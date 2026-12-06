import Image from "next/image";
import Link from "next/link";
import {
  ArrowUpRight,
  Building2,
  ChevronDown,
  Compass,
  House,
  MapPin,
  Menu,
  MessageCircle,
  Search,
} from "lucide-react";
import type { Location, Project } from "@prisma/client";
import { content, fields, safeUrl, visibleLocations } from "@/lib/data";
import { locationPath, money, types, whatsappLink } from "@/lib/catalog";
import { projectVisual } from "@/lib/project-media";
import {
  Consent,
  Favourite,
  LocationSelect,
  MobileContact,
  NavigationMenu,
  PropertyLink,
  TrackedLink,
} from "./client";
import { companyEmail, companyPhone, getCompanyContact } from "./contact-links";
import { PhotoCredits } from "./photo-credits";

export function Brand() {
  return (
    <Link href="/" className="brand" aria-label="PropFinder home">
      <Image
        src="/images/propfinder-logo.png"
        alt=""
        width={480}
        height={261}
        unoptimized
      />
    </Link>
  );
}
export async function Header() {
  const locations = await visibleLocations();
  const navigation = (
    <>
      <Link href="/">Home</Link>
      <NavigationMenu
        className="dropdown"
        label={
          <>
            Locations <ChevronDown size={13} />
          </>
        }
      >
        <div>
          {locations.map((place) => (
            <Link
              className={place.parent ? "sub-location" : ""}
              key={place.slug}
              href={locationPath(place)}
            >
              {place.name}
              {place.upcoming && <small>Coming Soon</small>}
            </Link>
          ))}
        </div>
      </NavigationMenu>
      <NavigationMenu
        className="dropdown"
        label={
          <>
            Properties <ChevronDown size={13} />
          </>
        }
      >
        <div>
          <PropertyLink places={locations}>All Properties</PropertyLink>
          {types.map((type) => (
            <PropertyLink key={type} places={locations} category={type}>
              {type}
            </PropertyLink>
          ))}
        </div>
      </NavigationMenu>
      <Link href="/new-launches">New Launches</Link>
      <Link href="/offers">Exclusive Offers</Link>
      <Link href="/about-us">About Us</Link>
      <Link href="/blogs">Insights</Link>
      <Link href="/contact-us">Contact Us</Link>
    </>
  );
  return (
    <header className="site-header">
      <div className="shell nav">
        <Brand />
        <nav className="desktop-nav" aria-label="Primary">
          {navigation}
        </nav>
        <div className="nav-actions">
          <LocationSelect locations={locations} />
          <Link className="button small desktop-cta" href="/contact-us#enquiry">
            Enquire Now
          </Link>
        </div>
        <NavigationMenu
          className="mobile-menu"
          label={
            <>
              <Menu />
              <span className="sr-only">Open navigation</span>
            </>
          }
        >
          <nav aria-label="Mobile primary">{navigation}</nav>
        </NavigationMenu>
      </div>
    </header>
  );
}
export function SectionHead({
  kicker,
  title,
  text,
  href,
  action,
}: {
  kicker?: string;
  title: string;
  text?: string;
  href?: string;
  action?: string;
}) {
  return (
    <div className="section-head">
      <div>
        {kicker && <p className="eyebrow">{kicker}</p>}
        <h2>{title}</h2>
        {text && <p className="muted">{text}</p>}
      </div>
      {href && (
        <Link className="view-all" href={href}>
          {action ?? "View all"} <ArrowUpRight size={16} />
        </Link>
      )}
    </div>
  );
}
export function LocationCard({
  place,
  count,
}: {
  place: Location;
  count: number;
}) {
  const image = safeUrl(place.image);
  return (
    <Link href={locationPath(place)} className="location-card">
      {image && (
        <Image
          src={image}
          alt=""
          fill
          unoptimized={!image.startsWith("/images/")}
          sizes="(max-width: 750px) 50vw, (max-width: 1279px) 33vw, 17vw"
        />
      )}
      {place.upcoming && <span className="coming">Coming Soon</span>}
      <div className="city-caption">
        <h3>{place.name}</h3>
        <p>
          {place.upcoming
            ? "Register interest"
            : `${count} ${count === 1 ? "project" : "projects"} · Explore`}
        </p>
      </div>
      <span className="city-arrow">
        <ArrowUpRight size={18} />
      </span>
    </Link>
  );
}
export function ProjectCard({
  project,
  place,
  branch,
}: {
  project: Project;
  place: Location;
  branch?: Location;
}) {
  const href = locationPath(place) + "/" + project.slug;
  const visual = projectVisual(project, place);
  const whatsapp = whatsappLink(
    place.whatsapp ?? branch?.whatsapp,
    place.name,
    project.name,
  );
  return (
    <article className="project-card">
      <div className="project-media">
        {visual ? (
          <Image
            src={visual.src}
            fill
            unoptimized={!visual.src.startsWith("/images/")}
            alt={visual.alt}
            sizes="(max-width: 750px) calc(100vw - 32px), (max-width: 1024px) 50vw, 33vw"
          />
        ) : (
          <div className="project-placeholder">
            <Building2 size={42} strokeWidth={1} />
            <span>Project image pending</span>
          </div>
        )}
        <span className="project-tag">
          {project.demo
            ? "Demonstration"
            : (project.status ?? (project.featured ? "Featured" : "Project"))}
        </span>
        {visual?.label && (
          <span className="project-image-label">{visual.label}</span>
        )}
        <Favourite slug={project.slug} />
      </div>
      <div className="project-body">
        <p className="project-developer">{project.developer}</p>
        <h3>
          <Link href={href}>{project.name}</Link>
        </h3>
        <p className="with-icon muted">
          <MapPin size={15} />
          {[project.locality, place.name].filter(Boolean).join(", ")}
        </p>
        {[
          project.type,
          project.bhk,
          project.size,
          project.rera && "RERA " + project.rera,
        ].some(Boolean) && (
          <p className="project-specs">
            {[
              project.type,
              project.bhk,
              project.size,
              project.rera && "RERA " + project.rera,
            ]
              .filter(Boolean)
              .join(" · ")}
          </p>
        )}
        <p className="price">
          {project.price != null
            ? money(project.price) + " onwards"
            : "Pricing unavailable"}
        </p>
        <div className="project-actions">
          <Link href={href} className="button small outline">
            View Details
          </Link>
          <Link href={href + "#enquiry"} className="button small">
            Enquire Now
          </Link>
          {whatsapp && (
            <TrackedLink
              className="icon-action"
              href={whatsapp}
              event="whatsapp_click"
              label="Enquire on WhatsApp"
            >
              <MessageCircle size={19} />
            </TrackedLink>
          )}
        </div>
      </div>
    </article>
  );
}
export function ProjectGrid({
  projects,
  locations,
}: {
  projects: Project[];
  locations: Location[];
}) {
  return (
    <div className="project-grid">
      {projects.map((project) => {
        const place = locations.find(
          (item) => item.slug === project.locationSlug,
        )!;
        return (
          <ProjectCard
            key={project.slug}
            project={project}
            place={place}
            branch={locations.find((item) => item.slug === place.parent)}
          />
        );
      })}
    </div>
  );
}
export async function Footer() {
  const [locations, settings] = await Promise.all([
    visibleLocations(),
    content("Website Settings"),
  ]);
  const setting = fields(settings[0]?.data);
  const tag = typeof setting.gtm === "string" ? setting.gtm : undefined;
  const socials = Object.entries(fields(setting.social)).flatMap(
    ([label, url]) => (safeUrl(url) ? [[label, safeUrl(url)!]] : []),
  );
  return (
    <footer className="footer">
      <div className="shell">
        <div className="footer-grid">
          <div>
            <Brand />
            <p>
              Real estate advisory for homebuyers and investors across India’s
              leading cities.
            </p>
            <div className="social">
              {socials.map(([label, url]) => (
                <a key={label} href={url}>
                  {label}
                </a>
              ))}
            </div>
          </div>
          <div>
            <h3>PropFinder</h3>
            <Link href="/about-us">About Us</Link>
            <Link href="/new-launches">New Launches</Link>
            <Link href="/offers">Exclusive Offers</Link>
            <Link href="/blogs">Insights</Link>
            <Link href="/contact-us">Contact Us</Link>
          </div>
          <div>
            <h3>Properties</h3>
            {types.map((type) => (
              <Link key={type} href={"/properties?type=" + type}>
                {type}
              </Link>
            ))}
          </div>
          <div>
            <h3>Locations</h3>
            {locations
              .filter((place) => !place.parent)
              .map((place) => (
                <Link key={place.slug} href={locationPath(place)}>
                  {place.name}
                  {place.upcoming ? " · Coming Soon" : ""}
                </Link>
              ))}
          </div>
          <div>
            <h3>Branch contacts</h3>
            {locations
              .filter((place) => place.address || place.phone || place.whatsapp)
              .map((place) => (
                <div key={place.slug}>
                  <strong>{place.name}</strong>
                  {place.address && <address>{place.address}</address>}
                  {place.phone && (
                    <TrackedLink href={"tel:" + place.phone} event="call_click">
                      {place.phone}
                    </TrackedLink>
                  )}
                  {place.whatsapp && (
                    <TrackedLink
                      href={whatsappLink(place.whatsapp, place.name)!}
                      event="whatsapp_click"
                    >
                      WhatsApp
                    </TrackedLink>
                  )}
                </div>
              ))}
            <Link href="/contact-us#enquiry">Speak to an advisor</Link>
          </div>
        </div>
        <p className="footer-disclaimer">
          Project information is indicative and subject to verification with the
          developer. Demonstration listings do not represent offers or current
          availability.
        </p>
        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} PropFinder</span>
          <Link href="/privacy-policy">Privacy Policy</Link>
          <Link href="/terms-and-conditions">Terms &amp; Disclaimer</Link>
          <Consent tag={tag} />
          <PhotoCredits />
        </div>
      </div>
    </footer>
  );
}
export async function MobileBar({
  place,
  project,
}: {
  place?: Location;
  project?: Project;
}) {
  const whatsapp = whatsappLink(
    place?.whatsapp,
    place?.name ?? "",
    project?.name,
  );
  const contact = await getCompanyContact();
  return (
    <nav className="mobile-bar" aria-label="Quick actions">
      {!project && (
        <>
          <Link href="/">
            <House size={19} />
            Home
          </Link>
          <Link href="/properties">
            <Search size={19} />
            Explore
          </Link>
        </>
      )}
      <MobileContact
        phone={place?.phone ?? companyPhone}
        whatsapp={whatsapp ?? contact.whatsapp}
        email={companyEmail}
        instagram={contact.instagram}
      />
      {project ? (
        <a href="#enquiry">
          <Compass size={19} />
          Enquire Now
        </a>
      ) : (
        <Link href="/contact-us#enquiry">
          <Compass size={19} />
          Enquire
        </Link>
      )}
    </nav>
  );
}
export function Breadcrumbs({
  items,
}: {
  items: { label: string; href: string }[];
}) {
  const all = [{ label: "Home", href: "/" }, ...items];
  const origin = process.env.SITE_URL || "http://localhost:3000";
  return (
    <>
      <nav className="crumbs" aria-label="Breadcrumb">
        {all.map(({ label, href }, index) =>
          index === all.length - 1 ? (
            <span key={href} aria-current="page">
              {label}
            </span>
          ) : (
            <Link key={href} href={href}>
              {label}
            </Link>
          ),
        )}
      </nav>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: all.map(({ label, href }, index) => ({
            "@type": "ListItem",
            position: index + 1,
            name: label,
            item: new URL(href, origin).href,
          })),
        }}
      />
    </>
  );
}
export function JsonLd({ data }: { data: object }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(data).replace(/</g, "\\u003c"),
      }}
    />
  );
}
