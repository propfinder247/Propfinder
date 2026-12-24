import { ArrowUpRight, CalendarDays, Mail, MessageCircle, Phone } from "lucide-react";
import Link from "next/link";
import { ContactSymbol } from "./contact-symbol";
import { companyEmail, whatsappLink } from "@/lib/catalog";
import { content, fields } from "@/lib/data";
import { TrackedLink } from "./client";

export const companyPhone = "+916364837694";
export { companyEmail };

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
      return url.href;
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
    ) ?? instagramProfile(process.env.CONTACT_INSTAGRAM) ??
    "https://www.instagram.com/propfinder_blr?bqrl=N3Vmc2g2MjRlZHRz";
  const whatsappNumber =
    settings.contactWhatsApp ?? process.env.CONTACT_WHATSAPP;
  const whatsapp =
    typeof whatsappNumber === "string" &&
    /^\+[1-9]\d{7,14}$/.test(whatsappNumber)
      ? whatsappLink(whatsappNumber, "Bangalore")
      : whatsappLink(companyPhone, "Bangalore");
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
          const caption = (
            <>
              <ContactSymbol icon={icon} />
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
