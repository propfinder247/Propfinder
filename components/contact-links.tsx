import { ArrowUpRight, CalendarDays, Mail, MessageCircle, Phone } from "lucide-react";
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
  if (onContactPage) {
    return (
      <nav className="office-contact" id="contact-channels" aria-label="Contact PropFinder">
        {channels.map(({ label, icon, href, event }) => {
          if (!href) return null;
          const Icon = icon === "phone" ? Phone : icon === "envelope" ? Mail : MessageCircle;
          return (
            <TrackedLink key={icon} href={href} event={event}>
              <Icon size={21} aria-hidden/>
              <span><small>{label}</small>
                {icon === "phone" ? companyPhone : icon === "envelope" ? companyEmail : "Open " + label}
              </span>
            </TrackedLink>
          );
        })}
        <Link href="#enquiry"><CalendarDays size={21}/><span><small>Prefer a callback?</small>Request a call</span><ArrowUpRight size={17}/></Link>
      </nav>
    );
  }
  return (
    <div className="contact-strip">
      <nav className="shell contact-links" aria-label="Company contact links">
        {channels.map(({ label, icon, href, event }) => {
          const artwork = contactIcons[icon];
          const caption = (
            <>
              <span
                className={`contact-icon contact-icon-${icon}`}
                aria-hidden="true"
              >
                {icon === "envelope" ? (
                  <svg width="34" height="34" viewBox="0 -6 44 44" focusable="false">
                    <g className="gmail-envelope">
                      <path className="mail-flap" fill="#ea4335" d="M10 15V3l12 9 12-9v12l-12 9Z"/>
                      <g className="mail-letter">
                        <rect x="9" y="0" width="26" height="24" rx="2" fill="#fff" stroke="#a6b8d3" strokeWidth="1.5"/>
                        <path d="M14 6h16m-16 5h11" stroke="#4285f4" strokeWidth="2" strokeLinecap="round"/>
                        <path d="M9 13 22 22 35 13V32H9Z" fill="#dce8fa"/>
                      </g>
                      <path fill="#4285f4" d="M3 32h7V15L0 7.5V29a3 3 0 0 0 3 3Z"/>
                      <path fill="#34a853" d="M34 32h7a3 3 0 0 0 3-3V7.5L34 15Z"/>
                      <path fill="#fbbc04" d="M34 3v12l10-7.5v-3a4.5 4.5 0 0 0-7.2-3.6Z"/>
                      <path fill="#c5221f" d="M0 4.5v3L10 15V3L7.2 0.9A4.5 4.5 0 0 0 0 4.5Z"/>
                    </g>
                  </svg>
                ) : icon === "instagram" ? (
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2">
                    <rect x="2.5" y="2.5" width="19" height="19" rx="5.6"/>
                    <circle className="camera-lens" cx="12" cy="12" r="4.6"/>
                    <path className="camera-wink" d="M8 12q4 4 8 0" strokeLinecap="round"/>
                    <circle cx="17.6" cy="6.5" r="1.25" fill="white" stroke="none"/>
                  </svg>
                ) : (
                  <svg width="20" height="20" viewBox={artwork.viewBox}
                    fill="currentColor" focusable="false">
                    <path d={artwork.path} />
                  </svg>
                )}
              </span>
              <span className="contact-label">{label}</span>
            </>
          );
          return href ? (
            <TrackedLink key={label} href={href} event={event}>
              {caption}
            </TrackedLink>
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
    </div>
  );
}
