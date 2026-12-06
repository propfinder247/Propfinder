import { db } from "@/lib/db";
export async function GET(
  _: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const media =
    process.env.DATABASE_URL && /^[a-z0-9]{8,40}$/.test(id)
      ? await db.media.findUnique({ where: { id } })
      : null;
  if (!media) return new Response("Media not found", { status: 404 });
  return new Response(new Uint8Array(media.bytes), {
    headers: {
      "Content-Type": media.mime,
      "Content-Disposition":
        (media.mime === "application/pdf" ? "attachment" : "inline") +
        '; filename="' +
        media.name +
        '"',
      "Content-Security-Policy": "default-src 'none'; sandbox",
      "Cache-Control": "public, max-age=300",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
