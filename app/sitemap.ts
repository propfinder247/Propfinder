import type { MetadataRoute } from "next";
import { catalogue, content } from "@/lib/data";
import { locationPath } from "@/lib/catalog";
export const dynamic = "force-dynamic";
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = process.env.SITE_URL ?? "http://localhost:3000";
  const [{ locations, projects }, articles] = await Promise.all([
    catalogue(),
    content("Blogs"),
  ]);
  const paths = [
    "/",
    "/properties",
    "/new-launches",
    "/offers",
    "/about-us",
    "/contact-us",
    "/blogs",
    "/privacy-policy",
    "/terms-and-conditions",
    ...locations.map(locationPath),
    ...projects
      .filter((project) => !project.demo)
      .map(
        (project) =>
          locationPath(
            locations.find((place) => place.slug === project.locationSlug)!,
          ) +
          "/" +
          project.slug,
      ),
    ...articles.map((item) => "/blogs/" + item.id),
  ];
  return paths.map((path) => ({ url: new URL(path, base).href }));
}
