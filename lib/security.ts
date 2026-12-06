import { createHash, createHmac, randomBytes } from "node:crypto";
import { cookies, headers } from "next/headers";
import { db } from "./db";

export const sessionCookie = "pf-admin";
export const digest = (text: string) =>
  createHash("sha256").update(text).digest("hex");
export const keyed = (text: string) => {
  const secret = process.env.LEAD_HASH_SECRET;
  if (!secret || secret.length < 32)
    throw new Error("LEAD_HASH_SECRET must contain at least 32 characters.");
  return createHmac("sha256", secret).update(text).digest("hex");
};

export function sameOrigin(values: Headers) {
  const configured = process.env.SITE_URL ?? "http://localhost:3000";
  return values.get("origin") === new URL(configured).origin;
}
export async function confirmOrigin() {
  if (!sameOrigin(await headers()))
    throw new Error("Request origin is not permitted.");
}

export async function rateLimit(
  scope: string,
  identity: string,
  limit: number,
  seconds: number,
) {
  const duration = seconds * 1000;
  const window = Math.floor(Date.now() / duration);
  const key = keyed(JSON.stringify([scope, identity, window]));
  const record = await db.rateLimit.upsert({
    where: { key },
    create: { key, expiresAt: new Date((window + 1) * duration) },
    update: { count: { increment: 1 } },
  });
  return record.count > limit;
}
export async function createSession(userId: string) {
  const token = randomBytes(32).toString("base64url");
  const expiresAt = new Date(Date.now() + 8 * 3600000);
  await db.session.create({
    data: { userId, tokenHash: digest(token), expiresAt },
  });
  (await cookies()).set(sessionCookie, token, {
    httpOnly: true,
    secure: process.env.SITE_URL?.startsWith("https://"),
    sameSite: "strict",
    expires: expiresAt,
    path: "/",
  });
}
export async function currentUser() {
  if (!process.env.DATABASE_URL) return null;
  const token = (await cookies()).get(sessionCookie)?.value;
  if (!token) return null;
  const session = await db.session.findUnique({
    where: { tokenHash: digest(token) },
    include: {
      user: {
        select: { id: true, email: true, team: true, role: true, active: true },
      },
    },
  });
  return session && session.expiresAt > new Date() && session.user.active
    ? session.user
    : null;
}
export async function closeSession() {
  const jar = await cookies();
  const token = jar.get(sessionCookie)?.value;
  if (token)
    await db.session.deleteMany({ where: { tokenHash: digest(token) } });
  jar.delete(sessionCookie);
}
export function requestIp(values: Headers) {
  const trusted = process.env.TRUSTED_CLIENT_IP_HEADER;
  return trusted
    ? values.get(trusted)?.split(",")[0]?.trim() || "unknown"
    : "unknown";
}
