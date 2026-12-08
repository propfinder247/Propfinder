import type { Metadata } from "next";
import Image from "next/image";
import {
  ArrowUpRight,
  Building,
  Building2,
  Compass,
  Gem,
  House,
  Map,
  MapPinned,
  ShieldCheck,
} from "lucide-react";
import { HeroSearch, Journey, PropertyLink } from "@/components/client";
import { Branches, ContentCards, QuickEnquiry } from "@/components/content";
import {
  JsonLd,
  LocationCard,
  ProjectGrid,
  SectionHead,
} from "@/components/site";
import { catalogue, content, fields } from "@/lib/data";
import { types } from "@/lib/catalog";

export async function generateMetadata(): Promise<Metadata> {
  const settings = fields(
    (await content("SEO Settings")).find(
      (item) => fields(item.data).path === "/",
    )?.data,
  );
  return {
    alternates: { canonical: "/" },
    ...(typeof settings.title === "string" ? { title: settings.title } : {}),
    ...(typeof settings.description === "string"
      ? { description: settings.description }
      : {}),
  };
}
export default async function Home() {
  const { locations, projects } = await catalogue();
  const featured = projects.filter((project) => project.featured).slice(0, 3);
  const launches = projects
    .filter((project) =>
      ["New Launch", "Upcoming"].includes(project.status ?? ""),
    )
    .slice(0, 3);
  const icons = [Building2, House, Map, Building, Gem];
  return (
    <>
      <Journey />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "RealEstateAgent",
          name: "PropFinder",
          url: process.env.SITE_URL ?? "http://localhost:3000",
        }}
      />
      <section className="hero" aria-labelledby="home-title">
        <div className="shell hero-inner">
          <div className="hero-copy">
            <h1 id="home-title">Find a place <em>worth coming home to.</em></h1>
            <p className="hero-description">
              Discover apartments, villas and plots across India’s leading cities.
              Tell us where you’d like to buy and find properties that fit.
            </p>
          </div>
          <div className="hero-showcase">
            <div className="hero-photo">
              <Image
                className="hero-image"
                src="/images/hero-gold.webp"
                alt=""
                fill
                fetchPriority="high"
                loading="eager"
                sizes="(max-width: 800px) calc(100vw - 32px), (max-width: 1424px) 68vw, 940px"
              />
            </div>
            <div className="hero-search-panel">
              <h2>Find a property</h2>
              <HeroSearch locations={locations} />
            </div>
          </div>
        </div>
      </section>
      <section className="home-discovery" aria-label="Property types">
        <div className="shell">
          <div className="type-grid">
            {types.map((type, index) => {
              const Icon = icons[index];
              return (
                <PropertyLink key={type} places={locations} category={type}>
                  <Icon size={26} strokeWidth={1.5} />
                  <span>
                    {
                      [
                        "Apartments",
                        "Villas",
                        "Plots",
                        "Commercial Properties",
                        "Luxury Properties",
                      ][index]
                    }
                  </span>
                  <ArrowUpRight size={16} />
                </PropertyLink>
              );
            })}
          </div>
        </div>
      </section>
            <section className="tint home-featured" id="featured">
        <div className="shell section">
          <SectionHead
            title="Featured right now"
            href="/properties"
            action="View all projects"
          />
          {featured.length ? (
            <ProjectGrid locations={locations} projects={featured} />
          ) : (
            <p className="empty-inline">
              No featured projects are currently published.
            </p>
          )}
        </div>
      </section>
      <section className="shell section" id="locations">
        <SectionHead
          title="Browse by city"
          href="/properties"
          action="Browse all properties"
        />
        <div className="location-grid">
          {locations
            .filter((place) => !place.parent)
            .map((place) => (
              <LocationCard
                key={place.slug}
                place={place}
                count={
                  projects.filter(
                    (project) =>
                      project.locationSlug === place.slug ||
                      locations.some(
                        (child) =>
                          child.parent === place.slug &&
                          child.slug === project.locationSlug,
                      ),
                  ).length
                }
              />
            ))}
        </div>
      </section>
      <section className="shell section">
        <SectionHead
          title="New Launches and Upcoming Projects"
          href="/new-launches"
          action="See new launches"
        />
        {launches.length ? (
          <ProjectGrid locations={locations} projects={launches} />
        ) : (
          <p className="empty-inline">
            New projects will appear here as launch information is confirmed.
          </p>
        )}
      </section>
<section className="shell section">
        <SectionHead title="Exclusive Offers" href="/offers" />
        <ContentCards kind="Exclusive Offers" limit={3} />
      </section>
      <section className="tint">
        <div className="shell section">
          <SectionHead title="Trusted Developer Partners" />
          <ContentCards kind="Developers" />
        </div>
      </section>
      <section className="advisory">
        <div className="shell section">
          <SectionHead
            kicker="Property advisory"
            title="Why Choose PropFinder"
          />
          <div className="value-grid">
            <article>
              <MapPinned />
              <h3>Search by city</h3>
              <p>
                Explore local markets and find projects where you want to live
                or invest.
              </p>
            </article>
            <article>
              <Compass />
              <h3>Shortlist with confidence</h3>
              <p>
                Compare project details and ask for the information you need
                before visiting.
              </p>
            </article>
            <article>
              <ShieldCheck />
              <h3>Get local guidance</h3>
              <p>
                Your enquiry goes to the team responsible for your preferred
                location.
              </p>
            </article>
          </div>
        </div>
      </section>
      <section className="shell section">
        <SectionHead title="Customer Testimonials" />
        <ContentCards kind="Testimonials" limit={3} />
      </section>
      <section className="tint">
        <div className="shell section">
          <SectionHead
            title="Real Estate Insights and Blogs"
            href="/blogs"
            action="Browse insights"
          />
          <ContentCards kind="Blogs" limit={3} />
        </div>
      </section>
      <section className="shell section" id="branches">
        <SectionHead
          title="Our Branches"
          href="/contact-us"
          action="Branch contacts"
        />
        <Branches />
      </section>
      <QuickEnquiry />
    </>
  );
}
