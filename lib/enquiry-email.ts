import nodemailer from "nodemailer";
import type { Lead } from "@prisma/client";
import { budgets, companyEmail } from "./catalog";

type Details = Pick<Lead, "id" | "name" | "phone" | "email" | "budget" |
  "projectName" | "intent" | "createdAt" | "source" | "team">;

export async function notifyCompany(lead: Details, location: string) {
  const pass = process.env.SMTP_PASSWORD;
  const provider = process.env.SMTP_PROVIDER;
  const key = process.env.RESEND_API_KEY?.trim();
  const budget = budgets.find(item => item.value === lead.budget)?.label;
  const message = {
    from: { name: "PropFinder", address: companyEmail },
    to: companyEmail,
    replyTo: lead.email || undefined,
    subject: `New PropFinder ${lead.intent.replace("-", " ")} • ${location}`,
    text: [
      `Name: ${lead.name}`,
      `Mobile: ${lead.phone}`,
      `Email: ${lead.email || "Not provided"}`,
      `Location: ${location}`,
      `Project: ${lead.projectName || "General enquiry"}`,
      `Budget: ${budget || "Any budget"}`,
      `Request: ${lead.intent}`,
      `Team: ${lead.team}`,
      `Source: ${lead.source || "direct"}`,
      `Received: ${lead.createdAt.toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })} IST`,
      `Reference: ${lead.id}`,
    ].join("\n"),
  };
  try {
    if (key) {
      const response = await fetch("https://api.resend.com/emails", {
        method: "POST",
        redirect: "error",
        signal: AbortSignal.timeout(10000),
        headers: {
          Authorization: `Bearer ${key}`,
          "Content-Type": "application/json",
          "Idempotency-Key": `enquiry/${lead.id}`,
        },
        body: JSON.stringify({
          from: "PropFinder <enquiries@propfinder.org.in>",
          to: [companyEmail],
          reply_to: message.replyTo,
          subject: message.subject,
          text: message.text,
        }),
      });
      if (!response.ok) console.error("Resend rejected enquiry", lead.id, response.status);
      return response.ok;
    }
    if (!pass || (provider !== "godaddy" && provider !== "google")) {
      console.warn("Configure RESEND_API_KEY or SMTP credentials.", lead.id);
      return false;
    }
    const smtp = nodemailer.createTransport({
      host: provider === "godaddy" ? "smtpout.secureserver.net" : "smtp.gmail.com",
      port: 465,
      secure: true,
      auth: { user: companyEmail, pass },
      connectionTimeout: 10000,
      greetingTimeout: 10000,
      socketTimeout: 15000,
    });
    await smtp.sendMail(message);
    return true;
  } catch (error) {
    const code = (error as { code?: string })?.code;
    console.error("Enquiry email failed", lead.id, code);
    return false;
  }
}

