import { AboutPropFinder } from "@/components/about";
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
          <h2>How enquiry data is used</h2>
          <p>
            PropFinder uses your contact details, preferred location and enquiry
            information to connect you with the appropriate property advisory
            team and respond to your request.
          </p>
          <h2>Analytics preferences</h2>
          <p>
            Optional analytics can be enabled or withdrawn in Privacy
            preferences. Campaign attribution may be stored for your browsing
            session and attached to an enquiry when you send it.
          </p>
          <h2>Privacy requests</h2>
          <p>
            Use the contact page to ask about access, correction or deletion of
            your enquiry details.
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
