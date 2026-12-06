import { createHmac } from "node:crypto";

export async function sendWebhook(
  url: string,
  secret: string,
  id: string,
  label: string,
  payload: object,
) {
  const body = JSON.stringify(payload);
  try {
    const response = await fetch(url, {
      method: "POST",
      redirect: "error",
      headers: {
        "Content-Type": "application/json",
        "X-PropFinder-Signature": createHmac("sha256", secret)
          .update(body)
          .digest("hex"),
        "Idempotency-Key": id,
      },
      body,
      signal: AbortSignal.timeout(5000),
    });
    if (!response.ok)
      console.error(label + " webhook status", response.status, id);
  } catch {
    console.error(label + " webhook delivery failed", id);
  }
}
