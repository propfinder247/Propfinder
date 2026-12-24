import { contactIcons } from "./contact-icons";
import { branches } from "./google-reviews";
import { Landmark } from "./landmark";
import Image from "next/image";
import Link from "next/link";
import type { LinkProps } from "next/link";
import {
  ArrowUpRight, ArrowUp, Phone, Mail, Headset, Map, Gem, Building,
  Building2,
  ChevronDown,
  FilePenLine,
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
  FooterVisibility,
  LocationSelect,
  MobileCall,
  MobileContact,
  NavigationMenu,
  PropertyLink,
  TrackedLink,
} from "./client";
import { companyEmail, companyPhone, getCompanyContact } from "./contact-links";
import { PhotoCredits } from "./photo-credits";
import { ThemeToggle, type Theme } from "./theme-toggle";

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
export async function Header({ theme }: { theme: Theme }) {
  const locations = await visibleLocations();
  const propertyIcons = [Building2, House, Map, Building, Gem];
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
              <MapPin size={16} aria-hidden />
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
            Explore Properties <ChevronDown size={13} />
          </>
        }
      >
        <div>
          <PropertyLink places={locations}><Search size={16}/>All Properties</PropertyLink>
          {types.map((type, index) => {
            const Icon = propertyIcons[index];
            return (
              <PropertyLink key={type} places={locations} category={type}>
                <Icon size={16} aria-hidden/>{type}
              </PropertyLink>
            );
          })}
        </div>
      </NavigationMenu>
      
      
      <Link href="/about-us">About Us</Link>
      <Link href="/#services">Our Services</Link><Link href="/blogs">Blogs</Link>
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
          <div className="header-city">
            <MapPin size={17} aria-hidden />
            <LocationSelect locations={locations} />
            <ChevronDown size={14} aria-hidden />
          </div>
          <ThemeToggle initialTheme={theme} />
          <Link className="button small desktop-cta" href="/contact-us#enquiry">
            <Headset size={18} aria-hidden /> Get Expert Advice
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
          <nav aria-label="Mobile primary">
            {navigation}
            <Link className="menu-advice" href="/contact-us#enquiry">
              <Headset size={18} aria-hidden/> Get Expert Advice
            </Link>
          </nav>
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
  href?: LinkProps["href"];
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
export function LocationCard({ place }: { place: Location }) {
  return (
    <Link href={locationPath(place)} className="market-card">
      <Landmark slug={place.slug} />
      <h3>{place.name}</h3>
      {place.upcoming ? (
        <span className="market-soon">Coming Soon</span>
      ) : (
        <span>View location <ArrowUpRight size={15}/></span>
      )}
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
  const visual = projectVisual(project);
  const whatsapp = whatsappLink(
    place.whatsapp ?? branch?.whatsapp ?? companyPhone,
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
            : "Price on request"}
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
  const contact = await getCompanyContact();
  const profile = (name: string) =>
    socials.find(([label]) => label.toLowerCase() === name)?.[1];
  const channels = [
    ["Call", "tel:" + companyPhone, "phone"],
    ["WhatsApp", contact.whatsapp ?? "https://wa.me/" + companyPhone.slice(1), "whatsapp"],
    ["Email", "mailto:" + companyEmail, "envelope"],
    ["Instagram", contact.instagram ?? profile("instagram"), "instagram"],
    ["LinkedIn", profile("linkedin") ?? "https://www.linkedin.com/company/propfinder-blr/home/", "linkedin"],
    ["YouTube", profile("youtube") ?? "https://www.youtube.com/@PropfinderYT/", "youtube"],
  ] as const;
  const otherProfiles = socials.filter(([name]) =>
    !channels.some(([label]) => name.toLowerCase() === label.toLowerCase()));
  return (
    <footer className="footer" id="footer">
      <FooterVisibility />
      <div className="shell">
        <div className="footer-grid">
          <div className="footer-identity">
            <Brand />
            <p>Your strategic partner in real estate journeys.</p>
            <TrackedLink href={"tel:" + companyPhone} event="call_click">
              <Phone size={17}/> {companyPhone.replace(/^([+]91)([0-9]{5})([0-9]{5})$/, "$1 $2 $3")}
            </TrackedLink>
            <TrackedLink href={"mailto:" + companyEmail} event="email_click">
              <Mail size={17}/> {companyEmail}
            </TrackedLink>
            <nav className="footer-channels" aria-label="Contact and social media">
              {channels.map(([label, href, icon]) => {
                const symbol = icon === "linkedin" ? (
                  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <circle cx="5" cy="5" r="2.2"/>
                    <path d="M3 9h4v12H3zM10 9h4v1.6C16 7.4 22 8 22 14v7h-4v-7c0-3-4-3-4 0v7h-4z"/>
                  </svg>
                ) : icon === "youtube" ? (
                  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <rect x="1" y="5" width="22" height="14" rx="4"/>
                    <path d="M10 8.5v7l6-3.5Z" fill="#e00"/>
                  </svg>
                ) : icon === "envelope" ? (
                  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <rect x="1" y="5" width="22" height="15" rx="2"/>
                    <path className="footer-flap" d="M1 6 12 14 23 6" stroke="#da4036" strokeWidth="2" strokeLinejoin="round"/>
                  </svg>
                ) : icon === "instagram" ? (
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden="true">
                    <rect x="2" y="2" width="20" height="20" rx="6"/>
                    <circle className="footer-lens" cx="12" cy="12" r="4.6"/>
                    <circle cx="18" cy="6" r="1.3" fill="currentColor" stroke="none"/>
                  </svg>
                ) : (
                  <svg viewBox={contactIcons[icon].viewBox} fill="currentColor" aria-hidden="true">
                    <path d={contactIcons[icon].path}/>
                  </svg>
                );
                return href ? (
                  <a key={icon} data-icon={icon} aria-label={label} title={label} href={href}
                    target={href.startsWith("https:") ? "_blank" : undefined} rel="noopener noreferrer">
                    {symbol}
                  </a>
                ) : (
                  <span key={icon} data-icon={icon} role="link" aria-disabled="true"
                    title={label + " unavailable"} aria-label={label + " unavailable"}>{symbol}</span>
                );
              })}
            </nav>
            {otherProfiles.map(([label, url]) => (
              <a key={label} href={url}>{label}<ArrowUpRight size={14}/></a>
            ))}
          </div>
          <nav aria-label="Company">
            <h3>PropFinder</h3>
            <Link href="/about-us">About us</Link>
            <Link href="/#services">Our services</Link>
            <Link href="/#reviews">Google reviews</Link>
            <Link href="/#faq">FAQs</Link>
            <Link href="/blogs">Blogs</Link>
            <Link href="/contact-us">Contact us</Link>
          </nav>
          <nav aria-label="Property types">
            <h3>Properties</h3>
            {types.map((type, index) => (
              <Link key={type} href={"/properties?type=" + type}>
                {["Apartments", "Villas", "Plots", "Commercial", "Luxury homes"][index]}
              </Link>
            ))}
            <Link href="/new-launches">New launches</Link>
          </nav>
          <nav className="footer-markets" aria-label="Property locations">
            <h3>Locations</h3>
            {locations.filter(place => !place.parent).map(place => (
              <Link key={place.slug} href={locationPath(place)}>
                {place.name}
                {place.upcoming && <small>Coming soon</small>}
              </Link>
            ))}
          </nav>
          <div className="footer-offices">
            <h3>Our offices</h3>
            {branches.map(branch => (
              <a key={branch.id} href={branch.url} target="_blank" rel="noopener noreferrer">
                <MapPin size={17}/>{branch.city}<ArrowUpRight size={15}/>
              </a>
            ))}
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
            <Link className="footer-cta" href="/contact-us#enquiry">Talk to an advisor <ArrowUpRight size={16}/></Link>
          </div>
        </div>
        <div className="footer-note">
          <p className="footer-disclaimer">
          Project information is indicative and subject to verification with the
          developer. Demonstration listings do not represent offers or current
          availability.
        </p>
          <a className="footer-up" href="#main" aria-label="Back to top"><ArrowUp size={20}/></a>
        </div>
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
    place?.whatsapp ?? (place ? companyPhone : undefined),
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
      <MobileCall phone={place?.phone ?? companyPhone} />
      <MobileContact
        whatsapp={whatsapp ?? contact.whatsapp}
        email={companyEmail}
        instagram={contact.instagram}
      />
      {project ? (
        <a href="#enquiry">
          <FilePenLine size={22} aria-hidden />
          Enquire Now
        </a>
      ) : (
        <Link href="/contact-us#enquiry">
          <FilePenLine size={22} aria-hidden />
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
