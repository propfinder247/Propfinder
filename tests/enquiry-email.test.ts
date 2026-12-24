import nodemailer from "nodemailer";
import test from "node:test";
import assert from "node:assert/strict";
import { notifyCompany } from "../lib/enquiry-email";

test("enquiry SMTP uses the selected provider and a fixed company inbox", async t => {
  const env = process.env;
  process.env = { ...env, RESEND_API_KEY: "", SMTP_PASSWORD: "mock", SMTP_PROVIDER: "godaddy" };
  t.after(() => { process.env = env; });
  const hosts: string[] = [];
  const messages: { to: string; text: string; replyTo?: string }[] = [];
  t.mock.method(nodemailer, "createTransport", (options: { host: string; secure: boolean; port: number }) => {
    assert.equal(options.secure, true);
    assert.equal(options.port, 465);
    hosts.push(options.host);
    return { sendMail: async (message: { to: string; text: string; replyTo?: string }) => messages.push(message) };
  });
  const lead = {
    id: "demo", name: "Sample", phone: "+910000000000", email: "sample@example.org",
    intent: "site-visit", budget: "under-50l", projectName: "Example Homes",
    team: "Sales", source: "direct", createdAt: new Date(),
  };
  assert.equal(await notifyCompany(lead, "Chennai"), true);
  assert.equal(messages[0].to, "info@propfinder.org.in");
  assert.equal(messages[0].replyTo, lead.email);
  assert.ok(String(messages[0].text).includes(lead.phone));
  process.env.SMTP_PROVIDER = "google";
  await notifyCompany({ ...lead, email: null }, "Chennai");
  assert.equal(messages[1].replyTo, undefined);
  delete process.env.SMTP_PROVIDER;
  assert.equal(await notifyCompany(lead, "Chennai"), false);
  assert.deepEqual(hosts, ["smtpout.secureserver.net", "smtp.gmail.com"]);
  process.env.SMTP_PROVIDER = "google";
  process.env.RESEND_API_KEY = "mock";
  const requests: RequestInit[] = [];
  t.mock.method(globalThis, "fetch", async (url: string, init: RequestInit) => {
    assert.equal(url, "https://api.resend.com/emails");
    requests.push(init);
    return new Response(null, { status: requests.length === 1 ? 200 : 403 });
  });
  assert.equal(await notifyCompany(lead, "Chennai"), true);
  const body = JSON.parse(String(requests[0].body));
  assert.deepEqual(body.to, ["info@propfinder.org.in"]);
  assert.equal(body.reply_to, lead.email);
  assert.ok(body.text.includes(lead.phone));
  assert.equal(await notifyCompany(lead, "Chennai"), false);
  assert.equal(hosts.length, 2);
});
