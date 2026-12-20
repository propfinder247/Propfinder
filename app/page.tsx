import { BuyerFaq } from "@/components/buyer-faq";
import { GoogleReviews } from "@/components/google-reviews";
import { Advisory } from "@/components/advisory";
import { PropertyIcon } from "@/components/property-icon";
import { Suspense } from "react";
import type { Metadata } from "next";
import Image, { getImageProps } from "next/image";
import Link from "next/link";
import { ArrowUpRight, Phone, ArrowRight } from "lucide-react";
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
import { filterProjects, get, type Query } from "@/lib/filter";
import { MortgageCalculator } from "@/components/mortgage-calculator";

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
export default async function Home({
  searchParams,
}: {
  searchParams: Promise<Query>;
}) {
  const [{ locations, projects }, query] = await Promise.all([
    catalogue(),
    searchParams,
  ]);
  const cities = locations.filter((place) => !place.parent);
  const activeCities = cities.filter((place) => !place.upcoming);
  const selectedMarket = get(query, "city");
  const city = activeCities.find((place) =>
    place.slug === (selectedMarket === "bangalore" ? "karnataka" : selectedMarket),
  );
  const cityProjects = filterProjects(
    projects,
    { location: city?.slug },
    locations,
  );
  const featured = [
    ...cityProjects.filter((project) => project.featured),
    ...cityProjects.filter((project) => !project.featured),
  ].slice(0, 3);
  const launches = projects
    .filter((project) =>
      ["New Launch", "Upcoming"].includes(project.status ?? ""),
    )
    .slice(0, 3);
  const phoneImage = getImageProps({
    src: "/images/hero-phone.png",
    width: 1122,
    height: 1402,
    sizes: "100vw",
    alt: "",
  });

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
      <section className="residence" aria-labelledby="home-title">
        <picture>
          <source media="(max-width: 600px)" srcSet={phoneImage.props.srcSet} sizes="100vw" />
          <Image src="/images/hero-villa.png" fill loading="eager" fetchPriority="high" sizes="100vw" alt="" />
        </picture>
        <div className="shell welcome">
          <p className="signature">Your Strategic Partner in Real Estate Journeys.</p>
          <h1 id="home-title">Find More <span>Than a Home.</span><br/><em>Find Your Future.</em></h1>
          <p className="intro">Compare premium apartments, villas and plots across India’s leading cities. Our local advisors can help you shortlist homes and plan site visits.</p>
          <p className="phone-intro">Explore apartments, villas and plots with a local property expert.</p>
          <div className="hero-buttons">
            <Link href="/properties">Explore Properties <ArrowRight size={18}/></Link>
            <Link href="#enquiry"><Phone size={17}/> Talk to an Expert</Link>
          </div>
          <nav className="hero-markets" aria-label="Explore active markets">
            {activeCities.map((place) => (
              <Link key={place.slug} href={{ pathname: "/", query: { city: place.slug }, hash: "featured" }}>
                {place.name}
              </Link>
            ))}
          </nav>
        </div>
      </section>
      <div className="shell search-wrap"><HeroSearch locations={locations} configurations={Array.from(new Set(projects.flatMap(p=>p.bhk?[p.bhk]:[]))).sort()} /></div>
      <section className="shell section" id="locations">
        <SectionHead
          title="Explore by Location"
          href="/properties"
          action="View All Properties"
        />
        <div className="location-grid">
          {cities.map((place) => (
            <LocationCard
              key={place.slug}
              place={place}
              count={
                filterProjects(projects, { location: place.slug }, locations).length
              }
            />
          ))}
        </div>
      </section>
      <section className="tint home-featured" id="featured">
        <div className="shell section">
          <SectionHead
            title="Featured Properties"
            href={{
              pathname: "/properties",
              query: city ? { location: city.slug } : undefined,
            }}
            action="View all"
          />
          <nav className="home-city-filters" aria-label="Filter top projects by location">
            <Link href="/#featured" aria-current={!city ? "true" : undefined}>
              All locations
            </Link>
            {activeCities.map((place) => (
              <Link
                key={place.slug}
                href={{
                  pathname: "/",
                  query: { city: place.slug },
                  hash: "featured",
                }}
                aria-current={city?.slug === place.slug ? "true" : undefined}
              >
                {place.name}
              </Link>
            ))}
          </nav>
          {featured.length ? (
            <ProjectGrid locations={locations} projects={featured} />
          ) : (
            <div className="featured-empty">
              <h3>No listings {city ? "in " + city.name : "available"} yet</h3>
              <p>Tell us what you are looking for and our advisors can help you explore your options.</p>
              <Link href="#enquiry" className="button">Talk to an advisor</Link>
            </div>
          )}
        </div>
      </section>
      <section className="shell section">
        <SectionHead title="Explore by Property Type"/>
        <div className="collection">
          {types.map((type, index) => (
            <PropertyLink key={type} places={locations} category={type} className="market-card">
              <PropertyIcon type={type} />
              <h3>{["Luxury Apartments", "Premium Villas", "Residential Plots", "Commercial Properties", "Luxury Investments"][index]}</h3>
              <span>Explore <ArrowUpRight size={15} /></span>
            </PropertyLink>
          ))}
        </div>
      </section>
      <aside className="shell launch-banner">
        <h2>New Launches &amp; Exclusive Offers</h2>
        <Link href="/new-launches">Explore launches ↗</Link>
        <Link href="/offers">View offers ↗</Link>
      </aside>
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
      <section className="shell section" id="home-loan">
        <MortgageCalculator />
      </section>
      <section className="tint">
        <div className="shell section partners">
          <SectionHead title="Our Developer Partners" />
          <Suspense fallback={<div role="status" className="loading-cards">Loading partners…</div>}><ContentCards kind="Developers" /></Suspense>
        </div>
      </section>
      <Advisory />
      <GoogleReviews />
      <section className="shell section" id="branches">
        <SectionHead
          title="Our Branches"
          href="/contact-us"
          action="Branch contacts"
        />
        <Branches />
      </section>
      <BuyerFaq />
      <QuickEnquiry />
    </>
  );
}
