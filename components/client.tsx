"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { contactIcons } from "./contact-icons";
import {
  ArrowUpRight,
  Compass, MapPin, Building2, IndianRupee, BedDouble, Mail, UserRound,
  Heart,
  House,
  MessageCircle,
  Phone,
  Search,
} from "lucide-react";
import {
  budgets,
  locationPath,
  types,
  utmKeys,
  whatsappLink,
} from "@/lib/catalog";

type Place = {
  slug: string;
  name: string;
  parent: string | null;
  upcoming: boolean;
};
type EventData = Record<string, string>;

export function track(event: string, data: EventData = {}) {
  if (stored("pf-analytics") !== "yes") return;
  const browser = window as Window & {
    dataLayer?: Array<Record<string, string>>;
  };
  (browser.dataLayer ??= []).push({ ...data, event });
}

export function Journey({
  location,
  property,
  filter,
}: {
  location?: string;
  property?: string;
  filter?: boolean;
}) {
  useEffect(() => {
    const url = new URL(window.location.href);
    const attribution = Object.fromEntries(
      utmKeys.flatMap((key) =>
        url.searchParams.has(key)
          ? [[key, url.searchParams.get(key)!.slice(0, 160)]]
          : [],
      ),
    );
    if (Object.keys(attribution).length)
      remember("pf-utm", JSON.stringify(attribution), "sessionStorage");
    if (location && stored("pf-location") !== location) {
      track("location_selected", { location });
      rememberLocation(location);
    }
    if (property) track("property_view", { project: property });
    if (filter) track("filter_applied", location ? { location } : {});
  }, [location, property, filter]);
  return null;
}

export function Consent({ tag }: { tag?: string }) {
  const consent = useSyncExternalStore(
    subscribe,
    () => stored("pf-analytics") ?? "no",
    () => "no",
  );
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (
      consent !== "yes" ||
      !tag ||
      !/^GTM-[A-Z0-9]+$/.test(tag) ||
      document.getElementById("pf-gtm")
    )
      return;
    const script = document.createElement("script");
    script.id = "pf-gtm";
    script.async = true;
    script.src = "https://www.googletagmanager.com/gtm.js?id=" + tag;
    document.head.append(script);
  }, [consent, tag]);
  return (
    <div className="consent">
      <button
        type="button"
        className="text-button"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        Privacy preferences
      </button>
      {open && (
        <div>
          <p>Allow optional analytics to help us improve property discovery?</p>
          <button
            className="button small"
            onClick={() => {
              remember("pf-analytics", "yes");
              window.dispatchEvent(new Event(storageEvent));
              setOpen(false);
            }}
          >
            Allow analytics
          </button>{" "}
          <button
            className="button small outline"
            onClick={() => {
              remember("pf-analytics", "no");
              if (consent === "yes") window.location.reload();
              else setOpen(false);
            }}
          >
            Decline
          </button>
        </div>
      )}
    </div>
  );
}

export function LocationSelect({ locations }: { locations: Place[] }) {
  const router = useRouter();
  const preferred = usePreferredLocation();
  const selected = preferred;
  return (
    <select
      aria-label="Switch location"
      value={locations.some((item) => item.slug === selected) ? selected : ""}
      onChange={(event) => {
        const place = locations.find(
          (item) => item.slug === event.target.value,
        );
        if (place) {
          if (place.slug !== preferred)
            track("location_selected", { location: place.slug });
          rememberLocation(place.slug);
          router.push(locationPath(place));
        }
      }}
    >
      <option value="" disabled>
        Location
      </option>
      {locations.map((place) => (
        <option value={place.slug} key={place.slug}>
          {place.name}
        </option>
      ))}
    </select>
  );
}

export function HeroSearch({ locations, configurations }: { locations: Place[]; configurations: string[] }) {
  const router = useRouter();
  const preferred = usePreferredLocation();
  const [choice, setChoice] = useState<{ slug: string; preferred: string }>();
  const selected = choice?.preferred === preferred ? choice.slug : preferred;
  return (
    <form
      className="finder"
      aria-label="Search properties"
      onSubmit={(event) => {
        event.preventDefault();
        const form = new FormData(event.currentTarget);
        const place = locations.find(
          (item) => item.slug === form.get("location"),
        );
        const query = new URLSearchParams();
        for (const key of ["type", "budget", "bhk"]) {
          const value = form.get(key);
          if (typeof value === "string" && value) query.set(key, value);
        }
        track("property_search", { location: place?.slug ?? "all" });
        router.push(
          (place ? locationPath(place) : "/properties") +
            (query.size && !place?.upcoming ? "?" + query : ""),
        );
      }}
    >
      <label>
        <span><MapPin/> Location</span>
        <select
          name="location"
          value={
            locations.some((place) => place.slug === selected) ? selected : ""
          }
          onChange={(event) =>
            setChoice({ slug: event.target.value, preferred })
          }
        >
          <option value="">Select location</option>
          {locations.map((place) => (
            <option value={place.slug} key={place.slug}>
              {place.name}
            </option>
          ))}
        </select>
      </label>
      <label>
        <span><Building2/> Property Type</span>
        <select name="type">
          <option value="">Any type</option>
          {types.map((type) => (
            <option key={type}>{type}</option>
          ))}
        </select>
      </label>
      <label>
        <span><IndianRupee/> Budget Range</span>
        <select name="budget">
          <option value="">Any budget</option>
          {budgets.map((budget) => (
            <option key={budget.value} value={budget.value}>
              {budget.label}
            </option>
          ))}
        </select>
      </label>
      <label><span><BedDouble/> Configuration</span><select name="bhk"><option value="">Any BHK</option>{(configurations.length ? configurations : ["1 BHK","2 BHK","3 BHK","4 BHK"]).map(value=><option key={value}>{value}</option>)}</select></label>
      <button type="submit" className="button">
        <Search size={18} />
        Search Properties
      </button>
    </form>
  );
}

export function Favourite({ slug }: { slug: string }) {
  const key = "pf-saved-" + slug;
  const saved = useSyncExternalStore(
    subscribe,
    () => stored(key) === "yes",
    () => false,
  );
  return (
    <button
      type="button"
      className="favourite"
      aria-label="Save project to favourites"
      aria-pressed={saved}
      onClick={() => {
        remember(key, saved ? "no" : "yes");
        window.dispatchEvent(new Event(storageEvent));
      }}
    >
      <Heart size={20} fill={saved ? "currentColor" : "none"} />
    </button>
  );
}

export function TrackedLink({
  href,
  event,
  children,
  className,
  label,
}: {
  href: string;
  event: string;
  children: React.ReactNode;
  className?: string;
  label?: string;
}) {
  return (
    <a
      className={className}
      href={href}
      aria-label={label}
      onClick={() => track(event)}
    >
      {children}
    </a>
  );
}

export function Enquiry({
  locations,
  location,
  project,
  intent = "enquiry",
}: {
  locations: Place[];
  location?: string;
  project?: string;
  intent?: string;
}) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const submitting = useRef(false);
  const preferred = usePreferredLocation();
  const [choice, setSelected] = useState<string>();
  const selected = location ?? choice ?? preferred;
  const [started, setStarted] = useState(false);
  return (
    <form
      className="enquiry"
      aria-busy={pending}
      onFocus={() => {
        if (!started) {
          setStarted(true);
          track("enquiry_started");
        }
      }}
      onSubmit={async (event) => {
        event.preventDefault();
        if (submitting.current) return;
        submitting.current = true;
        setError("");
        setPending(true);
        const form = Object.fromEntries(new FormData(event.currentTarget));
        try {
          const attribution = readAttribution();
          const response = await fetch("/api/enquiries", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              ...form,
              consent: form.consent === "on",
              project,
              intent,
              attribution,
              analyticsConsent: stored("pf-analytics") === "yes",
            }),
          });
          const result = await response.json();
          if (!response.ok) {
            setError(
              result.error ?? "Please check your details and try again.",
            );
            return;
          }
          if (!result.duplicate) {
            track("generate_lead", { event_id: result.id });
            if (intent === "site-visit")
              track("site_visit_requested", { event_id: result.id });
          }
          remember("pf-enquiry-confirmed", "yes", "sessionStorage");
          router.push("/thank-you");
        } catch {
          setError("We could not confirm receipt. Please try again.");
        } finally {
          submitting.current = false;
          setPending(false);
        }
      }}
    >
      <label>
        <span className="field-title"><UserRound aria-hidden/> Full name</span>
        <input
          name="name"
          autoComplete="name"
          required
          minLength={2}
          maxLength={100}
          placeholder="Enter your full name"
        />
      </label>
      <label>
        <span className="field-title"><Phone aria-hidden/> Mobile number</span>
        <input
          name="phone"
          type="tel"
          autoComplete="tel"
          required
          pattern="\+[1-9][0-9\x20\x28\x29\x2D]{7,22}"
          maxLength={24}
          aria-describedby="enquiry-phone-help"
          placeholder="+91 98765 43210"
        />
        <span className="field-help" id="enquiry-phone-help">
          Include the country code.
        </span>
      </label>
      <label>
        <span className="field-title"><MapPin aria-hidden/> Preferred location</span>
        <select
          name="location"
          required
          value={
            locations.some((place) => place.slug === selected) ? selected : ""
          }
          disabled={Boolean(location)}
          onChange={(event) => setSelected(event.target.value)}
        >
          <option value="">Select location</option>
          {locations.map((place) => (
            <option key={place.slug} value={place.slug}>
              {place.name}
            </option>
          ))}
        </select>
      </label>
      {location && <input type="hidden" name="location" value={location} />}
      <label>
        <span className="field-title"><IndianRupee aria-hidden/> Budget</span>
        <select name="budget">
          <option value="">Any budget</option>
          {budgets.map((budget) => (
            <option key={budget.value} value={budget.value}>
              {budget.label}
            </option>
          ))}
        </select>
      </label>
      <label className="full">
        <span className="field-title">
          <Mail aria-hidden/> Email <span className="muted">(optional)</span>
        </span>
        <input
          name="email"
          type="email"
          autoComplete="email"
          maxLength={160}
          placeholder="you@example.com"
        />
      </label>
      <div hidden>
        <label>
          Leave blank
          <input name="website" autoComplete="off" tabIndex={-1} />
        </label>
      </div>
      <label className="check full">
        <input name="consent" type="checkbox" required />
        <span>
          I agree to the <Link href="/privacy-policy">Privacy Policy</Link> and
          consent to being contacted about my enquiry.
        </span>
      </label>
      {error && (
        <p role="alert" className="form-error full">
          {error}
        </p>
      )}
      <button className="button full" disabled={pending}>
        {pending
          ? "Submitting…"
          : intent === "interest"
            ? "Register Your Interest"
            : intent === "site-visit"
              ? "Request Site Visit"
              : intent === "price"
                ? "Request Price Details"
                : "Submit Enquiry"}
        <ArrowUpRight size={18} />
      </button>
    </form>
  );
}

const storageEvent = "propfinder-preferences";
function subscribe(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(storageEvent, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(storageEvent, callback);
  };
}
function usePreferredLocation() {
  return useSyncExternalStore(
    subscribe,
    () => stored("pf-location") ?? "",
    () => "",
  );
}
function rememberLocation(slug: string) {
  remember("pf-location", slug);
  window.dispatchEvent(new Event(storageEvent));
}

export function GlobalMobileBar({
  branches,
  defaultBranch,
  fallbackPhone,
  contact,
}: {
  branches: (Place & { phone?: string | null; whatsapp?: string | null })[];
  defaultBranch?: string;
  fallbackPhone: string;
  contact: { email: string; instagram?: string; whatsapp?: string };
}) {
  const preferred = usePreferredLocation();
  const branch =
    branches.find((item) => item.slug === preferred) ??
    branches.find((item) => item.slug === defaultBranch);
  const whatsapp = whatsappLink(branch?.whatsapp, branch?.name ?? "");
  const phone = branch?.phone ?? fallbackPhone;
  const chat = whatsapp ?? contact.whatsapp;
  return (
    <div className="global-mobile">
      <nav className="mobile-bar" aria-label="Quick actions">
        <Link href="/">
          <House size={19} />
          Home
        </Link>
        <PropertyLink places={branches}>
          <Search size={19} />
          Search
        </PropertyLink>
        <MobileCall phone={phone} />
        {chat ? <TrackedLink href={chat} event="whatsapp_click"><MessageCircle size={19}/>WhatsApp</TrackedLink> : <MobileContact {...contact} />}
        <Link href="/contact-us#enquiry">
          <Compass size={19} />
          Enquire
        </Link>
      </nav>
    </div>
  );
}
function neverSubscribe() {
  return () => {};
}
export function EnquiryReceipt() {
  const confirmed = useSyncExternalStore(
    neverSubscribe,
    () => stored("pf-enquiry-confirmed", "sessionStorage") === "yes",
    () => false,
  );
  return confirmed ? (
    <p>
      Your enquiry was received. The team for your preferred location will
      follow up.
    </p>
  ) : null;
}

export function PropertyLink({
  places,
  category,
  children,
  className,
}: {
  places: Place[];
  category?: string;
  children: React.ReactNode;
  className?: string;
}) {
  const preferred = usePreferredLocation();
  const location = places.find(
    (place) => place.slug === preferred && !place.upcoming,
  );
  const path = location ? locationPath(location) : "/properties";
  return (
    <Link
      className={className}
      href={path + (category ? "?type=" + encodeURIComponent(category) : "")}
    >
      {children}
    </Link>
  );
}

export function NavigationMenu({
  label,
  className,
  children,
}: {
  label: React.ReactNode;
  className: string;
  children: React.ReactNode;
}) {
  const details = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    const closeOutside = (event: PointerEvent) => {
      const menu = details.current;
      if (
        menu?.open &&
        event.target instanceof Node &&
        !menu.contains(event.target)
      ) {
        menu.open = false;
      }
    };
    document.addEventListener("pointerdown", closeOutside);
    return () => document.removeEventListener("pointerdown", closeOutside);
  }, []);
  return (
    <details
      className={className}
      ref={details}
      onClick={(event) => {
        if (
          event.target instanceof Element &&
          event.target.closest("a") &&
          details.current
        )
          details.current.open = false;
      }}
      onKeyDown={(event) => {
        if (event.key !== "Escape" || !details.current?.open) return;
        event.stopPropagation();
        details.current.open = false;
        details.current.querySelector("summary")?.focus();
      }}
    >
      <summary>{label}</summary>
      {children}
    </details>
  );
}

type StorageKind = "localStorage" | "sessionStorage";

function stored(key: string, kind: StorageKind = "localStorage") {
  try {
    return window[kind].getItem(key);
  } catch {
    return null;
  }
}

function remember(
  key: string,
  value: string,
  kind: StorageKind = "localStorage",
) {
  try {
    window[kind].setItem(key, value);
  } catch {
    // Storage access can be blocked by the browser.
  }
}

function readAttribution() {
  try {
    const result = JSON.parse(stored("pf-utm", "sessionStorage") ?? "{}");
    return result && typeof result === "object" && !Array.isArray(result)
      ? result
      : {};
  } catch {
    return {};
  }
}

export function MobileCall({ phone }: { phone: string }) {
  return (
    <TrackedLink href={`tel:${phone}`} event="call_click" className="mobile-call">
      <Phone size={19} aria-hidden="true" />
      Call
    </TrackedLink>
  );
}

export function MobileContact({
  whatsapp,
  email,
  instagram,
}: {
  whatsapp?: string;
  email: string;
  instagram?: string;
}) {
  const menu = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    const closeOutside = (event: PointerEvent) => {
      if (
        menu.current?.open &&
        event.target instanceof Node &&
        !menu.current.contains(event.target)
      ) {
        menu.current.open = false;
      }
    };
    document.addEventListener("pointerdown", closeOutside);
    return () => document.removeEventListener("pointerdown", closeOutside);
  }, []);
  const channels = [
    {
      icon: "whatsapp",
      label: "WhatsApp",
      href: whatsapp,
      event: "whatsapp_click",
    },
    {
      icon: "envelope",
      label: "Email",
      href: "mailto:" + email,
      event: "email_click",
    },
    {
      icon: "instagram",
      label: "Instagram",
      href: instagram,
      event: "instagram_click",
    },
  ] as const;
  return (
    <details
      className="mobile-contact"
      ref={menu}
      onKeyDown={(event) => {
        if (event.key === "Escape" && menu.current?.open) {
          menu.current.open = false;
          menu.current.querySelector("summary")?.focus();
        }
      }}
    >
      <summary>
        <MessageCircle size={19} aria-hidden="true" />
        Contact
      </summary>
      <div
        className="mobile-contact-options"
        onClick={(event) => {
          if (
            event.target instanceof Element &&
            event.target.closest("a") &&
            menu.current
          ) {
            menu.current.open = false;
            menu.current.querySelector("summary")?.focus();
          }
        }}
      >
        {channels.map(({ icon, label, href, event }) => {
          const artwork = contactIcons[icon];
          const caption = (
            <>
              <span
                className={`contact-icon contact-icon-${icon}`}
                aria-hidden="true"
              >
                <svg
                  width="18"
                  height="18"
                  viewBox={artwork.viewBox}
                  fill="currentColor"
                >
                  <path d={artwork.path} />
                </svg>
              </span>
              {label}
            </>
          );
          return href ? (
            <TrackedLink key={icon} href={href} event={event}>
              {caption}
            </TrackedLink>
          ) : (
            <Link
              key={icon}
              href="/contact-us#contact-channels"
              aria-label={label + " contact options"}
            >
              {caption}
            </Link>
          );
        })}
      </div>
    </details>
  );
}
