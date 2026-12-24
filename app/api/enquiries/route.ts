import { after, NextResponse, type NextRequest } from "next/server";
import { db } from "@/lib/db";
import { enquirySchema } from "@/lib/lead";
import { sendWebhook } from "@/lib/webhook";
import { notifyCompany } from "@/lib/enquiry-email";
import { keyed, rateLimit, requestIp, sameOrigin } from "@/lib/security";

const error = (message: string, status: number) =>
  NextResponse.json(
    { error: message },
    { status, headers: { "Cache-Control": "no-store" } },
  );

export async function POST(request: NextRequest) {
  if (!sameOrigin(request.headers))
    return error("Request origin is not permitted.", 403);
  if (!request.headers.get("content-type")?.startsWith("application/json"))
    return error("Invalid submission format.", 415);
  const reader = request.body?.getReader();
  if (!reader)
    return error("Enter your contact details and select a location.", 422);
  let size = 0;
  const decoder = new TextDecoder();
  let json = "";
  try {
    for (;;) {
      const { value, done } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > 8192) {
        await reader.cancel();
        return error("Submission is too large.", 413);
      }
      json += decoder.decode(value, { stream: true });
    }
    json += decoder.decode();
  } catch {
    return error("Could not read the submission.", 400);
  }
  let body: unknown;
  try {
    body = JSON.parse(json);
  } catch {
    return error("Invalid submission format.", 400);
  }
  const parsed = enquirySchema.safeParse(body);
  if (!parsed.success) {
    const field = parsed.error.issues[0]?.path[0];
    return error(
      field === "phone"
        ? "Enter a valid mobile number including the country code."
        : field === "consent"
          ? "Please confirm that you agree to the Privacy Policy."
          : "Please check the details in the form and try again.",
      422,
    );
  }
  if (!process.env.DATABASE_URL)
    return error("Online enquiries are temporarily unavailable.", 503);
  const submission = parsed.data;
  try {
    if (
      (await rateLimit(
        "enquiry-ip",
        requestIp(request.headers),
        process.env.TRUSTED_CLIENT_IP_HEADER ? 25 : 120,
        300,
      )) ||
      (await rateLimit("enquiry-phone", submission.phone, 5, 300))
    )
      return error(
        "Too many attempts. Please try again in a few minutes.",
        429,
      );
    const project = submission.project
      ? await db.project.findUnique({
          where: { slug: submission.project },
          select: {
            slug: true,
            name: true,
            locationSlug: true,
            published: true,
          },
        })
      : undefined;
    if (
      submission.project &&
      (!project?.published || project.locationSlug !== submission.location)
    )
      return error("This project is no longer listed for enquiries.", 422);
    if (!project && ["price", "site-visit"].includes(submission.intent))
      return error("Choose a project for this request.", 422);
    const place = await db.location.findUnique({
      where: { slug: submission.location },
    });
    const parent = place?.parent
      ? await db.location.findUnique({ where: { slug: place.parent } })
      : undefined;
    if (
      !place?.active ||
      (place.parent && (!parent?.active || parent.upcoming)) ||
      (project && place.upcoming) ||
      (submission.intent === "interest" && !place.upcoming)
    )
      return error("Choose an available location.", 422);
    const intent = place.upcoming ? "interest" : submission.intent;
    const identity = JSON.stringify([
      submission.phone,
      place.slug,
      project?.slug ?? "",
      intent,
    ]);
    const lock = BigInt.asIntN(64, BigInt("0x" + keyed(identity).slice(0, 16)));
    const lead = await db.$transaction(async (transaction) => {
      await transaction.$queryRaw`SELECT 1 FROM pg_advisory_xact_lock(${lock})`;
      const now = Date.now();
      const window = Math.floor(now / 600000);
      const dedupeKey = (period: number) =>
        keyed(JSON.stringify([identity, period]));
      const existing = await transaction.lead.findFirst({
        where: {
          dedupeKey: { in: [dedupeKey(window), dedupeKey(window - 1)] },
          createdAt: { gt: new Date(now - 600000) },
        },
        select: { id: true },
      });
      if (existing) return null;
      return transaction.lead.create({
        data: {
          name: submission.name,
          phone: submission.phone,
          email: submission.email || null,
          locationSlug: place.slug,
          projectSlug: project?.slug,
          projectName: project?.name,
          budget: submission.budget || null,
          intent,
          source: submission.attribution.utm_source ?? "direct",
          attribution: submission.attribution,
          team: place.team,
          dedupeKey: dedupeKey(window),
          history: {
            create: { actor: "Website", status: "New Lead", team: place.team },
          },
        },
      });
    });
    if (!lead)
      return NextResponse.json(
        { duplicate: true },
        { headers: { "Cache-Control": "no-store" } },
      );
    after(async () => {
      await notifyCompany(lead, place.name);
    });
    const webhook = process.env.CRM_WEBHOOK_URL;
    const secret = process.env.CRM_WEBHOOK_SECRET;
    if (webhook?.startsWith("https://") && secret) {
      after(async () => {
        await sendWebhook(webhook, secret, lead.id, "CRM", {
          id: lead.id,
          name: lead.name,
          phone: lead.phone,
          email: lead.email,
          location: lead.locationSlug,
          project: lead.projectSlug,
          budget: lead.budget,
          intent: lead.intent,
          source: lead.source,
          team: lead.team,
          createdAt: lead.createdAt,
        });
      });
    }
    const conversionUrl = process.env.CONVERSION_WEBHOOK_URL;
    const conversionSecret = process.env.CONVERSION_WEBHOOK_SECRET;
    if (
      submission.analyticsConsent &&
      conversionUrl?.startsWith("https://") &&
      conversionSecret
    ) {
      after(() =>
        sendWebhook(conversionUrl, conversionSecret, lead.id, "Conversion", {
          event_name: "Lead",
          event_id: lead.id,
          event_time: Math.floor(lead.createdAt.getTime() / 1000),
          action_source: "website",
          event_source_url: new URL(
            "/thank-you",
            process.env.SITE_URL ?? "http://localhost:3000",
          ).href,
        }),
      );
    }
    return NextResponse.json(
      { id: lead.id, duplicate: false },
      { status: 201, headers: { "Cache-Control": "no-store" } },
    );
  } catch (failure) {
    console.error(
      "Enquiry persistence failed",
      failure instanceof Error ? failure.name : "Unknown",
    );
    return error("We could not save your enquiry. Please try again.", 503);
  }
}
