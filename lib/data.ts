import type { Project, Location } from "@prisma/client";
import { cache } from "react";
import { db } from "./db";
import { demonstrationProjects, locations } from "./catalog";
import { starterArticles } from "./editorial";

export const visibleLocations = cache(async () => {
  const allLocations = process.env.DATABASE_URL
    ? await db.location.findMany()
    : (locations as Location[]);
  const visible = allLocations.filter(
    (location) =>
      location.active &&
      (!location.parent ||
        allLocations.some(
          (parent) =>
            parent.slug === location.parent &&
            parent.active &&
            !parent.upcoming,
        )),
  );
  const ranks = new Map(
    locations.map((location, index) => [location.slug, index]),
  );
  return visible.sort(
    (a, b) =>
      (ranks.get(a.slug) ?? ranks.size) - (ranks.get(b.slug) ?? ranks.size) ||
      a.name.localeCompare(b.name),
  );
});

export const catalogue = cache(async () => {
  const visible = await visibleLocations();
  const marketSlugs = visible
    .filter((place) => !place.upcoming)
    .map((place) => place.slug);
  const projects = process.env.DATABASE_URL
    ? await db.project.findMany({
        where: { published: true, locationSlug: { in: marketSlugs } },
        orderBy: { createdAt: "desc" },
      })
    : (demonstrationProjects as Project[]).filter((project) =>
        marketSlugs.includes(project.locationSlug),
      );
  return { locations: visible, projects };
});

export const content = cache(async (kind: string) => {
  return process.env.DATABASE_URL
    ? db.content.findMany({
        where: { kind, published: true },
        orderBy: { title: "asc" },
      })
    : kind === "Blogs"
      ? starterArticles
      : [];
});

export function fields(value: unknown): Record<string, unknown> {
  return value && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {};
}
export function safeUrl(value: unknown): string | undefined {
  if (typeof value !== "string") return;
  if (/^\/(?![\/\\])[^\\\s]*$/.test(value)) return value;
  try {
    const url = new URL(value);
    if (url.protocol === "https:") return url.href;
  } catch {}
}

export function isCurrentOffer(data: Record<string, unknown>) {
  return (
    typeof data.validUntil !== "string" ||
    Date.parse(data.validUntil) >= Date.now()
  );
}
