import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, MapPin, Route } from "lucide-react";
import { branches } from "./google-reviews";
import { Breadcrumbs } from "./site";

export function AboutPropFinder() {
  return (
    <article className="about-company">
      <div className="company-hero">
        <Image src="/images/hero-gold.webp" alt="" fill sizes="100vw" loading="eager" />
        <div className="shell">
          <Breadcrumbs items={[{ label: "About PropFinder", href: "/about-us" }]} />
          <h1>About <em>PropFinder</em></h1>
          <p>For more than 15 years, we’ve helped homebuyers and investors in India find properties that fit their plans.</p>
          <Link href="#offices">Find an office <ArrowUpRight size={18}/></Link>
        </div>
      </div>
      <div className="shell section">
        <section className="company-story">
          <div>
            <p className="faq-label">Our milestones</p>
            <h2>15+ years in real estate</h2>
          </div>
          <div>
            <p>Our work starts with a conversation. For a family moving to Bengaluru, the daily school run might decide which neighbourhood to explore. For a buyer living overseas, the first step might be arranging a video walkthrough.</p>
            <p>Today, our teams in Karnataka and Tamil Nadu help buyers compare apartments, villas, plots and commercial spaces. We bring together floor plans, cost breakdowns and site visits so you can compare your options before you decide.</p>
          </div>
        </section>
        <section id="offices">
          <h2>Our offices in South India</h2>
          <div className="company-offices">
            {branches.map(({city, address, url}) => (
              <a key={city} href={url} target="_blank" rel="noopener noreferrer">
                <MapPin aria-hidden />
                <span><strong>{city}</strong>{address}</span>
                <ArrowUpRight size={18} aria-hidden />
              </a>
            ))}
          </div>
        </section>
        <section className="company-future">
          <Route size={36} aria-hidden />
          <div>
            <h2>Our plan for a pan-India presence</h2>
            <p>We plan to expand beyond our three offices and bring local property advice to more cities across India. Our goal is to help you explore a new city with guidance from people who know its neighbourhoods.</p>
          </div>
          <Link href="#enquiry">Talk to an advisor <ArrowUpRight size={17}/></Link>
        </section>
      </div>
    </article>
  );
}