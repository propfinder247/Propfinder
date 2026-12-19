import "@fontsource-variable/manrope/index.css";
import type { Metadata } from "next";
import { cookies } from "next/headers";
import { Footer, Header } from "@/components/site";
import {
  companyEmail,
  companyPhone,
  ContactLinks,
  getCompanyContact,
} from "@/components/contact-links";
import { GlobalMobileBar } from "@/components/client";
import { content, fields, visibleLocations } from "@/lib/data";
import "@fontsource/poppins/latin-600.css";
import "@fontsource/poppins/latin-700.css";
import "./style.css";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  metadataBase: new URL(process.env.SITE_URL ?? "http://localhost:3000"),
  title: {
    default: "PropFinder | Premium Real Estate Across India",
    template: "%s | PropFinder",
  },
  description:
    "Discover apartments, villas and plots across India’s leading cities with PropFinder.",
  openGraph: {
    siteName: "PropFinder",
    type: "website",
    images: ["/images/hero-gold.webp"],
  },
};

export default async function Layout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [locations, settings, preferences] = await Promise.all([
    visibleLocations(),
    content("Website Settings"),
    cookies(),
  ]);
  const theme = preferences.get("pf-theme")?.value === "dark" ? "dark" : "light";
  const defaultBranch = fields(settings[0]?.data).defaultBranch;
  const companyContact = await getCompanyContact();
  const branches = locations.map((place) => {
    const parent = locations.find((item) => place.parent === item.slug);
    return {
      slug: place.slug,
      name: place.name,
      parent: place.parent,
      upcoming: place.upcoming,
      phone: place.phone ?? parent?.phone,
      whatsapp: place.whatsapp ?? parent?.whatsapp,
    };
  });
  return (
    <html lang="en-IN" data-theme={theme}>
      <body>
        <a className="skip" href="#main">
          Skip to content
        </a>
        <ContactLinks />
        <Header theme={theme} />
        <main id="main">{children}</main>
        <Footer />
        <GlobalMobileBar
          branches={branches}
          fallbackPhone={companyPhone}
          contact={{ ...companyContact, email: companyEmail }}
          defaultBranch={
            typeof defaultBranch === "string" ? defaultBranch : undefined
          }
        />
      </body>
    </html>
  );
}
