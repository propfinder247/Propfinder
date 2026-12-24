import Image from "next/image";
import Link from "next/link";
import type { Location, Project } from "@prisma/client";
import {
  ArrowUpRight,
  Building2,
  CheckCircle2,
  Download,
  MapPin,
  MessageCircle,
  Phone,
} from "lucide-react";
import { locationPath, money, whatsappLink } from "@/lib/catalog";
import { companyPhone } from "./contact-links";
import { fields, safeUrl } from "@/lib/data";
import { projectVisual } from "@/lib/project-media";
import { Enquiry, Journey, TrackedLink } from "./client";
import { PageHero } from "./listing";
import { JsonLd, MobileBar, ProjectGrid, SectionHead } from "./site";

export function ProjectDetails({
  project,
  location,
  places,
  projects,
  intent,
}: {
  project: Project;
  location: Location;
  places: Location[];
  projects: Project[];
  intent: string;
}) {
  const details = fields(project.details);
  const text = (key: string) =>
    typeof details[key] === "string" ? (details[key] as string) : undefined;
  const list = (key: string) =>
    Array.isArray(details[key])
      ? (details[key] as unknown[]).filter(
          (value): value is string => typeof value === "string",
        )
      : [];
  const parent = places.find((place) => place.slug === location.parent);
  const path = locationPath(location) + "/" + project.slug;
  const place = {
    ...location,
    phone: location.phone ?? parent?.phone ?? companyPhone,
    whatsapp: location.whatsapp ?? parent?.whatsapp ?? companyPhone,
  };
  const whatsapp = whatsappLink(place.whatsapp, location.name, project.name);
  const visual = projectVisual(project);
  const photos = [
    ...new Set(
      [visual?.illustrative ? undefined : visual?.src, ...list("gallery")].flatMap(
        (value) => {
          const url = safeUrl(value);
          return url ? [url] : [];
        },
      ),
    ),
  ];
  const specs = [
    [
      "Starting price",
      project.price === null ? undefined : money(project.price),
    ],
    ["Configuration", project.bhk],
    ["Property type", project.type],
    ["Property size", project.size],
    ["Land area", text("landArea")],
    ["Number of units", text("units")],
    ["Unit configurations", text("configurations")],
    ["Construction status", project.status],
    ["Possession", text("possession")],
    ["RERA registration", project.rera],
  ].filter(([, value]) => value);
  const similar = projects
    .filter(
      (item) =>
        item.slug !== project.slug &&
        item.locationSlug === project.locationSlug,
    )
    .slice(0, 3);
  const coordinates = text("coordinates");
  const map =
    coordinates &&
    /^-?\d{1,3}(?:\.\d+)?,\s*-?\d{1,3}(?:\.\d+)?$/.test(coordinates)
      ? "https://maps.google.com/maps?output=embed&q=" +
        encodeURIComponent(coordinates)
      : undefined;
  const brochure = safeUrl(details.brochure);
  const plans = [
    safeUrl(details.floorPlan) && {
      label: "Floor Plans",
      url: safeUrl(details.floorPlan)!,
    },
    safeUrl(details.masterPlan) && {
      label: "Master Plan",
      url: safeUrl(details.masterPlan)!,
    },
  ].filter(Boolean) as { label: string; url: string }[];
  const questions = Object.entries(fields(details.faq)).filter(
    (entry): entry is [string, string] => typeof entry[1] === "string",
  );
  return (
    <>
      <Journey location={location.slug} property={project.slug} />
      {!project.demo && (
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@type": "RealEstateListing",
            name: project.name,
            url: new URL(path, process.env.SITE_URL ?? "http://localhost:3000")
              .href,
            description: text("overview"),
            image: photos.map(
              (photo) =>
                new URL(photo, process.env.SITE_URL ?? "http://localhost:3000")
                  .href,
            ),
            ...(project.price !== null
              ? {
                  offers: {
                    "@type": "Offer",
                    priceCurrency: "INR",
                    price: project.price,
                  },
                }
              : {}),
          }}
        />
      )}
      <PageHero
        title={project.name}
        text={[project.developer, project.locality, location.name]
          .filter(Boolean)
          .join(" · ")}
        crumbs={[
          ...(parent
            ? [{ label: parent.name, href: locationPath(parent) }]
            : []),
          { label: location.name, href: locationPath(location) },
          { label: project.name, href: path },
        ]}
      />
      <div className="shell section detail-grid">
        <div className="details">
          {photos.length ? (
            <div className="detail-gallery" aria-label="Project gallery">
              {photos.map((photo, index) => (
                <div key={photo}>
                  <Image
                    src={photo}
                    alt={
                      photo === visual?.src
                        ? visual.alt
                        : `${project.name} gallery image ${index + 1}`
                    }
                    fill
                    unoptimized={!photo.startsWith("/images/")}
                    sizes="(max-width: 750px) 100vw, 64vw"
                  />
                </div>
              ))}
            </div>
          ) : visual?.illustrative ? (
            <figure>
              <div className="project-media">
                <Image
                  src={visual.src}
                  alt={visual.alt}
                  fill
                  sizes="(max-width: 750px) 100vw, 64vw"
                />
                <span className="project-image-label">{visual.label}</span>
              </div>
              <figcaption className="project-image-credit">
                This illustration shows the property type only. The actual
                development may look different.
              </figcaption>
            </figure>
          ) : (
            <div className="project-media">
              <div className="project-placeholder">
                <Building2 size={44} />
                Project imagery pending
              </div>
            </div>
          )}
          {visual?.source && (
            <p className="project-image-credit">
              {visual.label} ·{" "}
              <a href={visual.source}>Image source: {visual.credit}</a>
            </p>
          )}
          <section>
            <h2>Project Overview</h2>
            <p>
              {project.demo
                ? "Demonstration listing. Pricing, specifications, RERA registration and availability have yet to be verified."
                : (text("overview") ??
                  "Ask an advisor for the latest project information.")}
            </p>
          </section>
          {specs.length > 0 && (
            <dl>
              {specs.map(([label, value]) => (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
          )}
          {(
            [
              "highlights",
              "amenities",
              "locationAdvantages",
              "connectivity",
            ] as const
          ).map((key, index) =>
            list(key).length ? (
              <section key={key}>
                <h2>
                  {
                    [
                      "Project Highlights",
                      "Amenities",
                      "Location Advantages",
                      "Connectivity",
                    ][index]
                  }
                </h2>
                <ul>
                  {list(key).map((item) => (
                    <li key={item} className="with-icon">
                      {index > 1 ? (
                        <MapPin size={16} />
                      ) : (
                        <CheckCircle2 size={16} />
                      )}{" "}
                      {item}
                    </li>
                  ))}
                </ul>
              </section>
            ) : null,
          )}
          {map && (
            <section>
              <h2>Project Location</h2>
              <iframe
                src={map}
                title={project.name + " location on Google Maps"}
                loading="lazy"
                referrerPolicy="no-referrer"
              />
            </section>
          )}
          <div className="detail-links">
            {plans.map((plan) => (
              <a key={plan.label} className="button outline" href={plan.url}>
                {plan.label}
                <ArrowUpRight size={18} />
              </a>
            ))}
            {brochure && (
              <TrackedLink
                href={brochure}
                className="button outline"
                event="brochure_download"
              >
                <Download size={18} />
                Download Brochure
              </TrackedLink>
            )}
            <Link
              href={path + "?intent=price#enquiry"}
              className="button outline"
            >
              Request Price Details
            </Link>
            <Link
              href={path + "?intent=site-visit#enquiry"}
              className="button outline"
            >
              Schedule Site Visit
            </Link>
          </div>
          {questions.length > 0 && (
            <section>
              <h2>Frequently Asked Questions</h2>
              {questions.map(([question, answer]) => (
                <details key={question}>
                  <summary>{question}</summary>
                  <p>{answer}</p>
                </details>
              ))}
            </section>
          )}
        </div>
        <aside
          className="detail-aside form-panel"
          id="enquiry"
          tabIndex={-1}
          aria-labelledby="project-enquiry-heading"
        >
          <h2 id="project-enquiry-heading">
            {intent === "price"
              ? "Request Price Details"
              : intent === "site-visit"
                ? "Schedule a Site Visit"
                : "Enquire About This Project"}
          </h2>
          <Enquiry
            key={intent}
            locations={places}
            project={project.slug}
            location={location.slug}
            intent={intent}
          />
          {(place.phone || whatsapp) && (
            <div className="detail-links" style={{ marginTop: 12 }}>
              {place.phone && (
                <TrackedLink
                  href={"tel:" + place.phone}
                  className="button small outline"
                  event="call_click"
                >
                  <Phone size={16} />
                  Call
                </TrackedLink>
              )}
              {whatsapp && (
                <TrackedLink
                  href={whatsapp}
                  className="button small outline"
                  event="whatsapp_click"
                >
                  <MessageCircle size={16} />
                  WhatsApp
                </TrackedLink>
              )}
            </div>
          )}
        </aside>
      </div>
      {similar.length > 0 && (
        <section className="tint">
          <div className="shell section">
            <SectionHead title="Similar Properties" />
            <ProjectGrid projects={similar} locations={places} />
          </div>
        </section>
      )}
      <div className="project-mobile">
        <MobileBar place={place} project={project} />
      </div>
    </>
  );
}
