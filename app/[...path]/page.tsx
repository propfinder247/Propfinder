import { AboutPropFinder } from "@/components/about";
import { companyEmail, companyPhone } from "@/components/contact-links";
import type { Metadata } from "next";
import Link from "next/link";
import { cache } from "react";
import { notFound } from "next/navigation";
import { EnquiryReceipt, Journey } from "@/components/client";
import { Branches, ContentCards, QuickEnquiry } from "@/components/content";
import { Listing, PageHero } from "@/components/listing";
import { ProjectDetails } from "@/components/project";
import { Breadcrumbs } from "@/components/site";
import { ContactLinks } from "@/components/contact-links";
import { catalogue, content, fields, safeUrl } from "@/lib/data";
import { locationPath } from "@/lib/catalog";
import { filterKeys, get, type Query } from "@/lib/filter";

const pages: Record<string, string> = {
  properties: "Explore Properties",
  "new-launches": "New Launches",
  offers: "Exclusive Offers",
  "about-us": "About PropFinder",
  "contact-us": "Contact PropFinder",
  blogs: "Real Estate Insights",
  "privacy-policy": "Privacy Policy",
  "terms-and-conditions": "Terms and Conditions",
  "thank-you": "Thank You",
};
type Props = {
  params: Promise<{ path: string[] }>;
  searchParams: Promise<Query>;
};

const resolve = cache(async (path: string) => {
  const data = await catalogue();
  const segments = path.slice(1).split("/");
  const location = data.locations.find((place) => path === locationPath(place));
  const project = data.projects.find((item) => {
    const place = data.locations.find(
      (location) => location.slug === item.locationSlug,
    );
    return place && path === locationPath(place) + "/" + item.slug;
  });
  const article =
    segments.length === 2 && segments[0] === "blogs"
      ? (await content("Blogs")).find((item) => item.id === segments[1])
      : undefined;
  const staticPage =
    segments.length === 1 && Object.hasOwn(pages, segments[0])
      ? segments[0]
      : undefined;
  const title =
    project?.name ??
    article?.title ??
    (location
      ? location.name + (location.upcoming ? " Coming Soon" : " Properties")
      : staticPage
        ? pages[staticPage]
        : "");
  return { ...data, path, location, project, article, title, staticPage };
});

export async function generateMetadata({
  params,
  searchParams,
}: Props): Promise<Metadata> {
  const { path: segments } = await params;
  const [{ path, title, project, staticPage, article, location }, query, seo] =
    await Promise.all([
      resolve("/" + segments.join("/")),
      searchParams,
      content("SEO Settings"),
    ]);
  if (!title) notFound();
  const settings = fields(
    seo.find((item) => fields(item.data).path === path)?.data,
  );
  const detail = fields(project?.details);
  const editorial = fields(article?.data);
  const name =
    typeof settings.title === "string"
      ? settings.title
      : typeof detail.seoTitle === "string"
        ? detail.seoTitle
        : title;
  const description =
    typeof settings.description === "string"
      ? settings.description
      : typeof detail.seoDescription === "string"
        ? detail.seoDescription
        : typeof editorial.description === "string"
          ? editorial.description
          : staticPage === "about-us"
            ? "Meet PropFinder, a real estate advisory with 15+ years of experience, offices in Bengaluru, Chennai and Coimbatore, and plans to expand across India."
          : location?.upcoming
            ? `Register to hear when PropFinder launches in ${location.name}.`
            : `${title}. Explore property information and enquiries with PropFinder.`;
  const noIndex =
    project?.demo ||
    staticPage === "thank-you" ||
    filterKeys.some((key) => get(query, key)) ||
    Boolean(get(query, "page"));
  return {
    title: name,
    description,
    alternates: { canonical: path },
    openGraph: {
      title: name,
      description,
      url: path,
      images: [
        safeUrl(project?.image) ??
          safeUrl(editorial.image) ??
          safeUrl(location?.image) ??
          "/images/hero-gold.webp",
      ],
    },
    robots: noIndex ? { index: false, follow: true } : undefined,
  };
}

export default async function PublicPage({ params, searchParams }: Props) {
  const [{ path: segments }, query] = await Promise.all([params, searchParams]);
  const {
    locations,
    projects,
    path,
    location,
    project,
    article,
    title,
    staticPage,
  } = await resolve("/" + segments.join("/"));
  if (!title) notFound();
  if (project)
    return (
      <ProjectDetails
        project={project}
        location={locations.find(
          (place) => place.slug === project.locationSlug,
        )!}
        places={locations}
        projects={projects}
        intent={
          ["price", "site-visit"].includes(get(query, "intent"))
            ? get(query, "intent")
            : "enquiry"
        }
      />
    );
  if (
    location ||
    staticPage === "properties" ||
    staticPage === "new-launches"
  ) {
    const available = location
      ? projects.filter(
          (item) =>
            item.locationSlug === location.slug ||
            locations.some(
              (place) =>
                place.parent === location.slug &&
                place.slug === item.locationSlug,
            ),
        )
      : staticPage === "new-launches"
        ? projects.filter((item) =>
            ["New Launch", "Upcoming"].includes(item.status ?? ""),
          )
        : projects;
    return (
      <Listing
        heading={title}
        places={locations}
        projects={available}
        path={path}
        query={query}
        location={location}
        parent={locations.find((place) => place.slug === location?.parent)}
      />
    );
  }
  const articles = fields(article?.data);
  const crumbs = [
    ...(article ? [{ label: "Insights", href: "/blogs" }] : []),
    { label: title, href: path },
  ];
  return (
    <>
      <Journey />
      {staticPage !== "about-us" && staticPage !== "contact-us" && <PageHero title={title} crumbs={crumbs} />}
      {article ? (
        <article className="shell section rich">
          {typeof articles.body === "string" ? (
            articles.body
              .split(/\n\s*\n/)
              .map((part, index) => <p key={index}>{part}</p>)
          ) : typeof articles.description === "string" ? (
            <p>{articles.description}</p>
          ) : null}
        </article>
      ) : null}
      {staticPage === "offers" && (
        <div className="shell section">
          <ContentCards kind="Exclusive Offers" />
        </div>
      )}
      {staticPage === "blogs" && (
        <div className="shell section">
          <ContentCards kind="Blogs" />
        </div>
      )}
      {staticPage === "about-us" && (
        <>
          <AboutPropFinder />
          <QuickEnquiry />
        </>
      )}
      {staticPage === "contact-us" && (
        <>
          <div className="contact-intro">
            <div className="shell">
              <Breadcrumbs items={crumbs} />
              <h1>Contact <em>PropFinder</em></h1>
              <p>Speak with our team about a property, a site visit or your next move.</p>
              <ContactLinks onContactPage />
            </div>
          </div>
          <section className="shell office-directory" id="branches">
            <p className="faq-label">Visit us</p>
            <h2>Our Branches</h2>
            <Branches directory />
          </section>
          <QuickEnquiry />
        </>
      )}
      {staticPage === "privacy-policy" && (
        <article className="shell section rich">
          <p>Last updated 23 December 2026</p>
          <p>
            This policy explains how PropFinder handles personal information when
            you browse property listings, request prices or brochures, arrange a
            site visit or contact our team. You can browse listings without
            submitting an enquiry.
          </p>
          <h2>Information we collect</h2>
          <p>
            When you enquire, we collect your name, mobile number, preferred
            location and any budget or email address you provide. We record the
            project you select, what you requested, the time of your enquiry and
            its follow-up history. If you call or message us, we also receive
            the details you choose to share.
          </p>
          <p>
            Our website processes technical information such as your IP address
            to limit repeated submissions and help prevent abuse. We also check
            for duplicate enquiries.
          </p>
          <h2>How we use your enquiry</h2>
          <p>
            We use your location and property preferences to route your request
            to the relevant advisory team. When you agree to be contacted, our
            team may call, email or message you on WhatsApp to answer questions,
            share property details or coordinate a visit. You can ask us to stop
            follow-ups or promotional messages at any time.
          </p>
          <h2>Cookies and browser storage</h2>
          <p>
            We use browser storage to remember your selected location, saved
            properties and analytics choice. We also use session storage to
            show an enquiry confirmation. Clearing site data in your browser
            can remove these preferences. It does not delete enquiries already
            sent to our team.
          </p>
          <h2>Campaigns and optional analytics</h2>
          <p>
            If you arrive through a campaign link, we may keep its source,
            medium and campaign name during your browsing session and include
            them with your enquiry. This helps us understand which campaigns
            generate enquiries, even when optional analytics is off.
          </p>
          <p>
            If you allow analytics, we may measure listing views, searches,
            contact clicks and completed enquiries. Where enabled, a measurement
            provider may receive an event identifier, time and confirmation page
            address. Open <strong>Privacy preferences</strong> in the footer
            and choose <strong>Decline</strong> to turn off future optional
            tracking in this browser.
          </p>
          <h2>Who receives your information</h2>
          <p>
            Our advisory team and service providers who host the website,
            store data or help manage enquiries may process your information.
            If we connect a customer relationship management system, it may
            receive your contact details, property preferences and campaign
            information so our team can follow up. We may also disclose records
            when required by law or to investigate misuse of the website.
          </p>
          <h2>WhatsApp and external websites</h2>
          <p>
            A WhatsApp link may prepare a message with the property name and
            location. You can edit it before sending. WhatsApp, social networks
            and other external sites handle information under their own privacy
            policies when you use their services.
          </p>
          <h2>Storage and security</h2>
          <p>
            We store enquiry records and follow-up history to manage requests
            and resolve questions about earlier conversations. How long we
            retain a record depends on the enquiry, any outstanding dispute and
            applicable record-keeping requirements. You can ask us about the
            retention or deletion of your record.
          </p>
          <p>
            We use access controls for enquiry management and encrypted
            connections for transfers to connected enquiry systems. No online
            service can guarantee complete security. Please keep passwords,
            one-time codes, bank details and identity documents out of property
            enquiries.
          </p>
          <h2>Children’s privacy</h2>
          <p>
            Our property enquiry service is intended for adults. If you believe
            a child has shared personal information with us, please contact us
            so we can review the record and arrange appropriate action.
          </p>
          <h2>Your choices and privacy requests</h2>
          <p>
            You can ask what information we hold about you, request a copy,
            correct inaccurate details, request deletion or withdraw consent
            for future contact. We may need to verify your identity before
            sharing or changing a record. If we need to retain information,
            you can ask us to explain why.
          </p>
          <h2>Changes to this policy</h2>
          <p>
            We will post revisions here and update the date above when our
            services or information practices change.
          </p>
          <h2>Contact us about privacy or complaints</h2>
          <p>
            Email <a href={`mailto:${companyEmail}?subject=Privacy%20request`}><u>{companyEmail}</u></a>{" "}
            or call <a href={`tel:${companyPhone}`}><u>{companyPhone}</u></a>.
            Include the phone number or email you used to enquire, the approximate
            date and what you would like us to review.
          </p>
          <Link className="view-all" href="/contact-us">
            Contact PropFinder
          </Link>
        </article>
      )}
      {staticPage === "terms-and-conditions" && (
        <article className="shell section rich">
          <h2>Project information and enquiries</h2>
          <p>
            Project information is subject to change and should be confirmed
            with the developer, including pricing, availability, specifications
            and registration. Submitting an enquiry does not reserve a property
            or confirm a site visit.
          </p>
          <p>
            Demonstration records are examples for browsing the catalogue and do
            not represent current availability or offers.
          </p>
        </article>
      )}
      {staticPage === "thank-you" && (
        <div className="shell section rich">
          <EnquiryReceipt />
          <Link className="button" href="/properties">
            Continue exploring properties
          </Link>
        </div>
      )}
    </>
  );
}
