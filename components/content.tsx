import { branches as offices } from "./google-reviews";
import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight, Building2, MapPin, CalendarDays, Headset, House, MessagesSquare } from "lucide-react";
import {
  visibleLocations,
  content,
  fields,
  isCurrentOffer,
  safeUrl,
} from "@/lib/data";
import { money, whatsappLink } from "@/lib/catalog";
import { Enquiry, TrackedLink } from "./client";

export const emptyMessages: Record<string, string> = {
  "Exclusive Offers": "No verified offers are currently published.",
  Blogs: "New articles will appear here when published.",
  Testimonials: "Customer testimonials will appear here once approved.",
  Developers:
    "Developer partners will appear here after their participation is confirmed.",
  Branches: "Branch contact details will appear here once verified.",
};
export async function ContentCards({
  kind,
  limit,
}: {
  kind: string;
  limit?: number;
}) {
  const items = (await content(kind))
    .filter((item) => {
      const data = fields(item.data);
      if (kind === "Developers") return data.confirmed === true;
      if (kind === "Exclusive Offers") return isCurrentOffer(data);
      return true;
    })
    .slice(0, limit);
  if (!items.length)
    return <p className="empty-inline">{emptyMessages[kind]}</p>;
  return (
    <div className="content-grid">
      {items.map((item) => {
        const data = fields(item.data);
        const image = safeUrl(data.image);
        const original =
          typeof data.originalPrice === "number" && data.originalPrice > 0
            ? data.originalPrice
            : undefined;
        const offer =
          typeof data.offerPrice === "number" && data.offerPrice > 0
            ? data.offerPrice
            : undefined;
        return (
          <article className="content-card" key={item.id}>
            {image && (
              <div className="content-image">
                <Image
                  src={image}
                  alt=""
                  fill
                  unoptimized
                  sizes="(max-width: 700px) 100vw, 33vw"
                />
              </div>
            )}
            {kind === "Developers" && !image && <Building2 />}
            <h3>
              {kind === "Blogs" ? (
                <Link href={"/blogs/" + item.id}>{item.title}</Link>
              ) : (
                item.title
              )}
            </h3>
            {typeof data.description === "string" && <p>{data.description}</p>}
            {kind === "Exclusive Offers" && (
              <>
                {offer !== undefined && (
                  <p>
                    {original !== undefined && original > offer && (
                      <>
                        <del>{money(original)}</del>
                        {" · "}
                      </>
                    )}
                    <strong>{money(offer)}</strong>
                  </p>
                )}
                {original !== undefined &&
                  offer !== undefined &&
                  original > offer && <p>Save {money(original - offer)}</p>}
                {typeof data.validUntil === "string" && (
                  <p>
                    Valid until{" "}
                    {new Date(data.validUntil).toLocaleDateString("en-IN", {
                      timeZone: "Asia/Kolkata",
                    })}
                  </p>
                )}
                <Link href="/contact-us#enquiry">
                  Ask about this offer <ArrowUpRight size={15} />
                </Link>
              </>
            )}
            {kind === "Blogs" && (
              <Link href={"/blogs/" + item.id}>
                Read article <ArrowUpRight size={15} />
              </Link>
            )}
          </article>
        );
      })}
    </div>
  );
}

export async function Branches({ directory = false }: { directory?: boolean }) {
  const locations = await visibleLocations();
  const branches = locations.filter(place =>
    place.address || place.phone || place.whatsapp ||
    (directory && offices.some(office => office.slug === place.slug))
  );
  return branches.length ? (
    <div className="content-grid">
      {branches.map((branch) => {
        const office = offices.find(item => item.slug === branch.slug);
        const address = branch.address || office?.address;
        return (
        <article className="content-card" key={branch.slug}>
          <div className="office-pin"><MapPin size={24} />{office?.state}</div>
          <h3>{office?.city ?? branch.name}</h3>
          {address && <address>{address}</address>}
          {office && (
            <a className="office-map" href={office.url} target="_blank" rel="noopener noreferrer"
              aria-label={`View ${office.city} office on Google Maps`}>
              View on Google Maps <ArrowUpRight size={17}/>
            </a>
          )}
          <div className="branch-actions">
            {branch.phone && (
              <TrackedLink
                className="button small outline"
                href={"tel:" + branch.phone}
                event="call_click"
              >
                Call {branch.phone}
              </TrackedLink>
            )}
            {branch.whatsapp && (
              <TrackedLink
                className="button small outline"
                href={whatsappLink(branch.whatsapp, branch.name)!}
                event="whatsapp_click"
              >
                WhatsApp
              </TrackedLink>
            )}
          </div>
        </article>
        );
      })}
    </div>
  ) : (
    <p className="empty-inline">{emptyMessages.Branches}</p>
  );
}

export async function QuickEnquiry() {
  const locations = await visibleLocations();
  return (
    <section className="enquiry-section" id="enquiry">
      <div className="shell enquiry-layout">
        <div className="advisor-copy">
          <p className="advisor-label">Talk to an advisor</p>
          <h2>Let’s find the right <em>property for you.</em></h2>
          <p>Share your preferred location and budget. A local advisor will contact you to discuss your plans.</p>
          <ul>
            <li><House aria-hidden/> A shortlist tailored to your budget</li>
            <li><MessagesSquare aria-hidden/> Answers about pricing and availability</li>
            <li><CalendarDays aria-hidden/> Help planning your site visits</li>
          </ul>
        </div>
        <div className="form-panel">
          <div className="advisor-heading">
            <span><Headset aria-hidden/></span>
            <h3>Request a callback</h3>
          </div>
          <Enquiry locations={locations} />
        </div>
      </div>
    </section>
  );
}
