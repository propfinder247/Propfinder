"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { Prisma, Role } from "@prisma/client";
import { z } from "zod";
import { canAccess, leadScope, moduleSlug, modules } from "@/lib/admin";
import { statuses, types } from "@/lib/catalog";
import { fields, safeUrl } from "@/lib/data";
import { db } from "@/lib/db";
import { internationalPhone, slug } from "@/lib/lead";
import { hashPassword, verifyPassword } from "@/lib/password";
import {
  closeSession,
  confirmOrigin,
  createSession,
  currentUser,
  rateLimit,
  requestIp,
} from "@/lib/security";

type State = { error?: string; message?: string };
const str = (form: FormData, key: string) => String(form.get(key) ?? "").trim();
const nullable = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .transform((value) => value || null);
const optionalPhone = z.union([
  z.literal("").transform(() => null),
  internationalPhone,
]);
const json = z.record(z.string(), z.unknown());
const reserved = new Set([
  "admin",
  "api",
  "images",
  "blogs",
  "properties",
  "offers",
  "new-launches",
  "about-us",
  "contact-us",
  "privacy-policy",
  "terms-and-conditions",
  "thank-you",
]);
const url = nullable(1000).refine(
  (value) => !value || Boolean(safeUrl(value)),
  "Enter a local path or an HTTPS URL.",
);
const projectSchema = z.object({
  slug,
  name: z.string().min(2).max(160),
  developer: z.string().min(2).max(160),
  locationSlug: slug,
  locality: nullable(120),
  type: z
    .union([z.literal(""), z.enum(types as [string, ...string[]])])
    .transform((value) => value || null),
  bhk: nullable(60),
  price: z.union([
    z.literal("").transform(() => null),
    z.coerce.number().int().positive().max(2147483647),
  ]),
  size: nullable(120),
  status: nullable(80),
  rera: nullable(150),
  image: url,
  featured: z.boolean(),
  published: z.boolean(),
  demo: z.boolean(),
  details: json,
});
const locationSchema = z.object({
  slug,
  name: z.string().min(2).max(120),
  parent: z.union([z.literal("").transform(() => null), slug]),
  team: z.string().min(2).max(100),
  image: url,
  phone: optionalPhone,
  whatsapp: optionalPhone,
  address: nullable(300),
  active: z.boolean(),
  upcoming: z.boolean(),
});

export async function signIn(_: State, form: FormData): Promise<State> {
  const failure = {
    error:
      "Sign-in failed. Check your credentials or try again in a few minutes.",
  };
  if (!process.env.DATABASE_URL)
    return {
      error:
        "Connect the database and seed the initial administrator to sign in.",
    };
  const email = str(form, "email").toLowerCase();
  const password = form.get("password");
  if (
    !z.string().max(160).email().safeParse(email).success ||
    typeof password !== "string" ||
    !password ||
    password.length > 200
  )
    return failure;
  try {
    await confirmOrigin();
    if (
      (await rateLimit("login-ip", requestIp(await headers()), 35, 900)) ||
      (await rateLimit("login-account", email, 8, 900))
    )
      return failure;
    const user = await db.user.findUnique({ where: { email } });
    const valid = await verifyPassword(
      password,
      user?.passwordHash ??
        "00000000000000000000000000000000:" + "0".repeat(128),
    );
    if (!user?.active || !valid) return failure;
    await createSession(user.id);
  } catch {
    return failure;
  }
  redirect("/admin");
}
export async function signOut() {
  await confirmOrigin();
  await closeSession();
  redirect("/admin");
}

export async function update(_: State, form: FormData): Promise<State> {
  try {
    await confirmOrigin();
    const user = await currentUser();
    const section = str(form, "section");
    if (
      !user ||
      !canAccess(user.role, section) ||
      !modules.includes(section) ||
      section === "Overview"
    )
      return { error: "You don’t have permission to make this change." };
    const id = str(form, "id");
    const operation = str(form, "operation");
    const checked = (key: string) => form.get(key) === "on";
    const collect = (keys: string[]) =>
      Object.fromEntries(keys.map((key) => [key, str(form, key)]));
    if (section === "Leads") {
      if (!id || operation !== "save")
        return { error: "Choose a lead to update." };
      const status = z
        .enum(statuses as [string, ...string[]])
        .parse(str(form, "status"));
      const remark = nullable(2000).parse(str(form, "remark"));
      const scope = leadScope(user);
      const lead = await db.lead.findFirst({ where: { AND: [scope, { id }] } });
      if (!lead) return { error: "This lead is outside your assigned team." };
      const team =
        user.role === "SUPER_ADMIN"
          ? z.string().min(2).max(100).parse(str(form, "team"))
          : lead.team;
      if (
        team !== lead.team &&
        !(await db.location.findFirst({
          where: { team },
          select: { slug: true },
        }))
      )
        return { error: "Choose a team configured in Locations." };
      const changed = await db.$transaction(async (tx) => {
        const result = await tx.lead.updateMany({
          where: { AND: [scope, { id }] },
          data: { status, team },
        });
        if (result.count)
          await tx.leadHistory.create({
            data: { leadId: id, actor: user.email, status, team, remark },
          });
        return result.count;
      });
      if (!changed)
        return {
          error: "The lead’s assignment changed. Refresh the dashboard.",
        };
    } else if (section === "Projects") {
      if (operation === "delete" && id) {
        if (user.role !== "SUPER_ADMIN")
          return { error: "Only a Super Admin can delete projects." };
        await db.project.delete({ where: { slug: id } });
      } else {
        const { details, ...data } = projectSchema.parse({
          ...collect([
            "slug",
            "name",
            "developer",
            "locationSlug",
            "locality",
            "type",
            "bhk",
            "price",
            "size",
            "status",
            "rera",
            "image",
          ]),
          featured: checked("featured"),
          published: checked("published"),
          demo: checked("demo"),
          details: JSON.parse(str(form, "details") || "{}"),
        });
        const place = await db.location.findUnique({
          where: { slug: data.locationSlug },
        });
        if (!place || (data.published && (!place.active || place.upcoming)))
          return {
            error: "Choose an active location for a published project.",
          };
        if (
          await db.location.findFirst({
            where: { parent: data.locationSlug, slug: data.slug },
          })
        )
          return { error: "The project URL conflicts with a city URL." };
        const input = { ...data, details: details as Prisma.InputJsonObject };
        if (id) {
          if (id !== data.slug)
            return { error: "Project slugs are fixed after creation." };
          await db.project.update({ where: { slug: id }, data: input });
        } else await db.project.create({ data: input });
      }
    } else if (section === "Locations") {
      const data = locationSchema.parse({
        ...collect([
          "slug",
          "name",
          "parent",
          "team",
          "image",
          "phone",
          "whatsapp",
          "address",
        ]),
        active: checked("active"),
        upcoming: checked("upcoming"),
      });
      if (reserved.has(data.slug) || data.parent === data.slug)
        return { error: "Choose a different location slug." };
      if (data.parent) {
        const parent = await db.location.findUnique({
          where: { slug: data.parent },
        });
        if (
          !parent ||
          parent.parent ||
          parent.upcoming ||
          (await db.location.findFirst({ where: { parent: data.slug } }))
        )
          return {
            error:
              "Choose a top-level active-market parent without creating a third nesting level.",
          };
        if (
          await db.project.findFirst({
            where: { slug: data.slug, locationSlug: data.parent },
          })
        )
          return { error: "The location URL conflicts with a project URL." };
      }
      if (id) {
        if (id !== data.slug)
          return { error: "Location slugs are fixed after creation." };
        await db.location.update({ where: { slug: id }, data });
      } else await db.location.create({ data });
    } else if (section === "Branches") {
      const branch = await db.location.findUnique({ where: { slug: id } });
      if (
        !branch ||
        (user.role !== "SUPER_ADMIN" &&
          (!user.team || branch.team !== user.team))
      )
        return { error: "This branch is outside your assigned team." };
      await db.location.update({
        where: { slug: id },
        data: {
          address: nullable(300).parse(str(form, "address")),
          phone: optionalPhone.parse(str(form, "phone")),
          whatsapp: optionalPhone.parse(str(form, "whatsapp")),
        },
      });
    } else if (section === "User Management") {
      if (id === user.id)
        return {
          error:
            "Use a different Super Admin account to edit your own account.",
        };
      const email = z
        .string()
        .email()
        .max(160)
        .parse(str(form, "email").toLowerCase());
      const role = z.nativeEnum(Role).parse(str(form, "role"));
      const team = nullable(100).parse(str(form, "team"));
      const active = checked("active");
      const password = form.get("password");
      if (
        ["BRANCH_MANAGER", "SALES"].includes(role) &&
        (!team || !(await db.location.findFirst({ where: { team } })))
      )
        return { error: "Assign a configured team to this user." };
      if (
        (!id || password) &&
        (typeof password !== "string" ||
          password.length < 14 ||
          password.length > 200)
      )
        return { error: "Use a password between 14 and 200 characters." };
      const passwordHash =
        typeof password === "string" && password
          ? await hashPassword(password)
          : undefined;
      if (id)
        await db.$transaction([
          db.user.update({
            where: { id },
            data: { email, role, team, active, passwordHash },
          }),
          db.session.deleteMany({ where: { userId: id } }),
        ]);
      else
        await db.user.create({
          data: { email, role, team, active, passwordHash: passwordHash! },
        });
    } else if (section === "Media Library") {
      if (operation === "delete" && id)
        await db.media.delete({ where: { id } });
      else {
        const media = form.get("file");
        if (
          !(media instanceof File) ||
          media.size < 12 ||
          media.size > 3_000_000
        )
          return { error: "Choose an image or PDF up to 3 MB." };
        const bytes = Buffer.from(await media.arrayBuffer());
        const mime = bytes.subarray(0, 3).equals(Buffer.from([255, 216, 255]))
          ? "image/jpeg"
          : bytes
                .subarray(0, 8)
                .equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))
            ? "image/png"
            : bytes.toString("ascii", 0, 4) === "RIFF" &&
                bytes.toString("ascii", 8, 12) === "WEBP"
              ? "image/webp"
              : bytes.toString("ascii", 0, 5) === "%PDF-"
                ? "application/pdf"
                : "";
        if (!mime || media.type !== mime)
          return { error: "Use a valid JPEG, PNG, WebP or PDF file." };
        const name = media.name.replace(/[^a-zA-Z0-9._-]/g, "_").slice(-120);
        if (id)
          await db.media.update({ where: { id }, data: { name, mime, bytes } });
        else await db.media.create({ data: { name, mime, bytes } });
      }
    } else {
      const existing = id
        ? await db.content.findFirst({ where: { id, kind: section } })
        : null;
      if (id && !existing)
        return { error: "This item could not be found in this module." };
      if (operation === "delete" && existing)
        await db.content.delete({ where: { id } });
      else {
        const title = z.string().min(2).max(160).parse(str(form, "title"));
        const data = fields(json.parse(JSON.parse(str(form, "data") || "{}")));
        const input = {
          kind: section,
          title,
          published: checked("published"),
          data: data as Prisma.InputJsonObject,
        };
        if (existing) await db.content.update({ where: { id }, data: input });
        else await db.content.create({ data: input });
      }
    }
    revalidatePath("/", "layout");
    revalidatePath("/admin/" + moduleSlug(section));
    return { message: operation === "delete" ? "Deleted." : "Saved." };
  } catch (failure) {
    if (failure instanceof z.ZodError) {
      const issue = failure.issues[0];
      return {
        error:
          (issue.path.join(".") ? issue.path.join(".") + " — " : "") +
          issue.message,
      };
    }
    if (failure instanceof SyntaxError)
      return { error: "Enter a valid JSON object." };
    if (
      failure instanceof Prisma.PrismaClientKnownRequestError &&
      failure.code === "P2002"
    )
      return { error: "A record with that identifier already exists." };
    console.error(
      "Admin update failed",
      failure instanceof Error ? failure.name : "Unknown",
    );
    return { error: "The change could not be saved." };
  }
}
