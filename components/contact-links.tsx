import Link from "next/link";
import { contactIcons } from "./contact-icons";
import { whatsappLink } from "@/lib/catalog";
import { content, fields } from "@/lib/data";
import { TrackedLink } from "./client";

export const companyPhone = "+918861393789";
export const companyEmail = "info@propfinder.org.in";

function instagramProfile(value: unknown) {
  if (typeof value !== "string") return;
  try {
    const url = new URL(value);
    if (
      url.protocol === "https:" &&
      ["www.instagram.com", "instagram.com"].includes(url.hostname) &&
      !url.username &&
      !url.password &&
      !url.port &&
      /^\/[\w.]+\/?$/.test(url.pathname)
    )
      return url.origin + url.pathname;
  } catch {}
}

export async function getCompanyContact() {
  const settings = fields((await content("Website Settings"))[0]?.data);
  const social = fields(settings.social);
  const instagram =
    instagramProfile(
      Object.entries(social).find(
        ([name]) => name.toLowerCase() === "instagram",
      )?.[1],
    ) ?? instagramProfile(process.env.CONTACT_INSTAGRAM);
  const whatsappNumber =
    settings.contactWhatsApp ?? process.env.CONTACT_WHATSAPP;
  const whatsapp =
    typeof whatsappNumber === "string" &&
    /^\+[1-9]\d{7,14}$/.test(whatsappNumber)
      ? whatsappLink(whatsappNumber, "Bangalore")
      : undefined;
  return { whatsapp, instagram };
}

export async function ContactLinks({
  onContactPage = false,
}: {
  onContactPage?: boolean;
}) {
  const { whatsapp, instagram } = await getCompanyContact();
  const channels = [
    {
      label: "Call",
      icon: "phone",
      href: "tel:" + companyPhone,
      event: "call_click",
    },
    {
      label: "WhatsApp",
      icon: "whatsapp",
      href: whatsapp,
      event: "whatsapp_click",
    },
    {
      label: "Email",
      icon: "envelope",
      href: "mailto:" + companyEmail,
      event: "email_click",
    },
    {
      label: "Instagram",
      icon: "instagram",
      href: instagram,
      event: "instagram_click",
    },
  ] as const;
  const missing = channels
    .filter((channel) => !channel.href)
    .map((channel) => channel.label);
  return (
    <div
      id={onContactPage ? "contact-channels" : undefined}
      className={onContactPage ? "contact-links-panel" : "contact-strip"}
    >
      <nav
        className={onContactPage ? "contact-links" : "shell contact-links"}
        aria-label={
          onContactPage
            ? "Contact the Bangalore office"
            : "Company contact links"
        }
      >
        {channels.map(({ label, icon, href, event }) => {
          const artwork = contactIcons[icon];
          const caption = (
            <>
              <span
                className={`contact-icon contact-icon-${icon}`}
                aria-hidden="true"
              >
                <svg
                  width="20"
                  height="20"
                  viewBox={artwork.viewBox}
                  fill="currentColor"
                  focusable="false"
                >
                  <path d={artwork.path} />
                </svg>
              </span>
              <span className="contact-label">{label}</span>
            </>
          );
          return href ? (
            <TrackedLink key={label} href={href} event={event}>
              {caption}
            </TrackedLink>
          ) : onContactPage ? (
            <span key={label} aria-disabled="true">
              {caption}
            </span>
          ) : (
            <Link
              key={label}
              href="/contact-us#contact-channels"
              aria-label={label + " contact options"}
            >
              {caption}
            </Link>
          );
        })}
      </nav>
      {onContactPage && missing.length > 0 && (
        <p>
          {missing.join(" and ")} contact details are pending. You can reach us
          by phone or email.
        </p>
      )}
    </div>
  );
}
