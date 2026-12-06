import { budgets } from "./catalog";
export type Query = Record<string, string | string[] | undefined>;
export const get = (query: Query, key: string) => {
  const value = query[key];
  return typeof value === "string" ? value.trim().slice(0, 150) : "";
};
export const filterKeys = [
  "q",
  "location",
  "locality",
  "type",
  "budget",
  "bhk",
  "developer",
  "status",
  "sort",
];
export function filterHref(
  path: string,
  query: Query,
  page = 1,
  omit?: string,
) {
  const params = new URLSearchParams();
  for (const key of filterKeys) {
    const value = get(query, key);
    if (value && key !== omit) params.set(key, value);
  }
  if (page > 1) params.set("page", String(page));
  return params.size ? path + "?" + params : path;
}

type Filterable = {
  name: string;
  developer: string;
  locationSlug: string;
  locality: string | null;
  type: string | null;
  price: number | null;
  status: string | null;
  bhk: string | null;
  createdAt: Date;
};

export function filterProjects<T extends Filterable>(
  projects: T[],
  query: Query,
  locations: { slug: string; parent: string | null }[],
) {
  const budget = budgets.find((item) => item.value === get(query, "budget"));
  const search = get(query, "q").toLowerCase();
  const place = get(query, "location");
  const matches = projects.filter(
    (project) =>
      (!search ||
        [project.name, project.developer].some((value) =>
          value.toLowerCase().includes(search),
        )) &&
      (!place ||
        project.locationSlug === place ||
        locations.some(
          (location) =>
            location.slug === project.locationSlug && location.parent === place,
        )) &&
      (!budget ||
        (project.price !== null &&
          project.price >= budget.min &&
          (budget.max === undefined || project.price < budget.max))) &&
      (["locality", "type", "bhk", "developer", "status"] as const).every(
        (key) => !get(query, key) || project[key] === get(query, key),
      ),
  );
  const sort = get(query, "sort");
  return matches.sort((a, b) => {
    if (sort === "price-asc" || sort === "price-desc") {
      if (a.price === null) return b.price === null ? 0 : 1;
      if (b.price === null) return -1;
      return sort === "price-asc" ? a.price - b.price : b.price - a.price;
    }
    return b.createdAt.getTime() - a.createdAt.getTime();
  });
}
