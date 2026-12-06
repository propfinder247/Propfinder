import { NextRequest } from "next/server";
import { leadFilters, leadScope } from "@/lib/admin";
import { db } from "@/lib/db";
import { csvCell } from "@/lib/lead";
import { currentUser, rateLimit } from "@/lib/security";
export async function GET(request: NextRequest) {
  const user = await currentUser();
  if (!user || !["SUPER_ADMIN", "BRANCH_MANAGER"].includes(user.role))
    return new Response("Forbidden", { status: 403 });
  if (await rateLimit("lead-export", user.id, 8, 300))
    return new Response("Too many requests", { status: 429 });
  const where = {
    AND: [
      leadScope(user),
      leadFilters(Object.fromEntries(request.nextUrl.searchParams)),
    ],
  };
  const columns = [
    "id",
    "name",
    "phone",
    "email",
    "locationSlug",
    "projectSlug",
    "projectName",
    "budget",
    "source",
    "team",
    "status",
    "intent",
    "createdAt",
  ] as const;
  const encode = new TextEncoder();
  let cursor: string | undefined;
  let first = true;
  const stream = new ReadableStream<Uint8Array>({
    async pull(controller) {
      if (first) {
        controller.enqueue(encode.encode(columns.join(",") + "\r\n"));
        first = false;
        return;
      }
      const rows = await db.lead.findMany({
        where,
        take: 500,
        orderBy: { id: "asc" },
        ...(cursor ? { cursor: { id: cursor }, skip: 1 } : {}),
      });
      if (!rows.length) {
        controller.close();
        return;
      }
      cursor = rows.at(-1)?.id;
      controller.enqueue(
        encode.encode(
          rows
            .map((row) =>
              columns
                .map((key) =>
                  csvCell(
                    key === "createdAt"
                      ? row.createdAt.toISOString()
                      : row[key],
                  ),
                )
                .join(","),
            )
            .join("\r\n") + "\r\n",
        ),
      );
    },
  });
  return new Response(stream, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="propfinder-leads.csv"',
      "Cache-Control": "no-store",
    },
  });
}
