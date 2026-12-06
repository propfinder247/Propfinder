import type { Prisma, Role } from "@prisma/client";
import { get, type Query } from "./filter";
export const modules = [
  "Overview",
  "Projects",
  "Locations",
  "Developers",
  "Leads",
  "Exclusive Offers",
  "Blogs",
  "Testimonials",
  "Branches",
  "Media Library",
  "SEO Settings",
  "Website Settings",
  "User Management",
];
export const moduleSlug = (name: string) =>
  name.toLowerCase().replaceAll(" ", "-");
export function canAccess(role: Role, section: string) {
  if (role === "SUPER_ADMIN") return modules.includes(section);
  if (role === "MARKETING")
    return [
      "Overview",
      "Projects",
      "Developers",
      "Exclusive Offers",
      "Blogs",
      "Testimonials",
      "Media Library",
      "SEO Settings",
    ].includes(section);
  if (role === "BRANCH_MANAGER")
    return ["Overview", "Leads", "Branches"].includes(section);
  return ["Overview", "Leads"].includes(section);
}
export function leadScope(user: {
  role: Role;
  team: string | null;
}): Prisma.LeadWhereInput {
  if (user.role === "SUPER_ADMIN") return {};
  if (["BRANCH_MANAGER", "SALES"].includes(user.role) && user.team)
    return { team: user.team };
  return { id: { in: [] } };
}
export function leadFilters(query: Query): Prisma.LeadWhereInput {
  const day = get(query, "day");
  const date = /^\d{4}-\d{2}-\d{2}$/.test(day)
    ? new Date(day + "T00:00:00+05:30")
    : undefined;
  const timestamp = date && Number.isFinite(date.getTime()) ? date : undefined;
  return {
    locationSlug: get(query, "location") || undefined,
    projectSlug: get(query, "project") || undefined,
    source: get(query, "source") || undefined,
    status: get(query, "status") || undefined,
    createdAt: timestamp
      ? { gte: timestamp, lt: new Date(timestamp.getTime() + 86400000) }
      : undefined,
  };
}
