import Link from "next/link";
import Image from "next/image";
import type { Location, Project } from "@prisma/client";
import { X } from "lucide-react";
import { FilterForm } from "./filter-form";
import { MobileFilters } from "./mobile-filters";
import { budgets, locationPath, types } from "@/lib/catalog";
import {
  filterHref,
  filterKeys,
  filterProjects,
  get,
  type Query,
} from "@/lib/filter";
import { safeUrl } from "@/lib/data";
import { Breadcrumbs, ProjectGrid } from "./site";
import { Enquiry, Journey } from "./client";

export function PageHero({
  title,
  text,
  crumbs,
  image,
}: {
  title: string;
  text?: string;
  crumbs: { label: string; href: string }[];
  image?: string;
}) {
  return (
    <div className={image ? "page-hero destination-hero" : "page-hero"}>
      {image && (
        <Image src={image} alt="" fill unoptimized sizes="100vw" preload />
      )}
      <div className="shell">
        <Breadcrumbs items={crumbs} />
        <h1>{title}</h1>
        {text && <p>{text}</p>}
      </div>
    </div>
  );
}
export function Listing({
  heading,
  places,
  projects,
  path,
  query,
  location,
  parent,
}: {
  heading: string;
  places: Location[];
  projects: Project[];
  path: string;
  query: Query;
  location?: Location;
  parent?: Location;
}) {
  const children = places.filter(
    (place) => place.parent === location?.slug && !place.upcoming,
  );
  const allowed = location
    ? [location, ...children]
    : places.filter((place) => !place.upcoming);
  const matches = filterProjects(projects, query, allowed);
  const pages = Math.max(1, Math.ceil(matches.length / 9));
  const page = Math.min(
    pages,
    Math.max(1, Number.parseInt(get(query, "page"), 10) || 1),
  );
  const select = (
    name: string,
    label: string,
    options: { value: string; label: string }[],
  ) => (
    <label>
      {label}
      <select
        name={name}
        defaultValue={get(query, name)}
        disabled={options.length === 0}
      >
        <option value="">{name === "sort" ? "Newest projects" : "Any"}</option>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );
  const values = (key: "locality" | "bhk" | "developer" | "status") =>
    [
      ...new Set(
        projects.flatMap((project) => (project[key] ? [project[key]] : [])),
      ),
    ]
      .sort()
      .map((value) => ({ value, label: value }));
  const crumbs = [
    ...(parent ? [{ label: parent.name, href: locationPath(parent) }] : []),
    { label: location?.name ?? heading, href: path },
  ];
  const activeFilters = filterKeys.flatMap((key) => {
    const value = get(query, key);
    if (!value || key === "sort") return [];
    const label =
      key === "budget"
        ? budgets.find((budget) => budget.value === value)?.label
        : key === "location"
          ? allowed.find((place) => place.slug === value)?.name
          : value;
    return [{ key, label: label ?? value }];
  });
  const filtered = activeFilters.length > 0;
  const filterForm = (
    <FilterForm path={path}>
      <label>
        Project or developer
        <input
          name="q"
          defaultValue={get(query, "q")}
          maxLength={150}
          placeholder="Search by name"
        />
      </label>
      {select(
        "location",
        "Location",
        allowed.map((place) => ({ value: place.slug, label: place.name })),
      )}
      {select("locality", "Locality", values("locality"))}
      {select(
        "type",
        "Property type",
        types.map((value) => ({ value, label: value })),
      )}
      {select("budget", "Budget", budgets)}
      {select("bhk", "BHK", values("bhk"))}
      {select("developer", "Developer", values("developer"))}
      {select("status", "Project status", values("status"))}
      {select("sort", "Sort by", [
        { value: "price-asc", label: "Price low to high" },
        { value: "price-desc", label: "Price high to low" },
      ])}
      <div className="filter-actions">
        <button className="button small">Apply filters</button>
        <Link href={path} className="button small outline">
          Clear all filters
        </Link>
      </div>
    </FilterForm>
  );
  return (
    <>
      <Journey
        key={JSON.stringify(query)}
        location={location?.slug}
        filter={filtered}
      />
      <PageHero
        title={heading}
        crumbs={crumbs}
        image={location?.upcoming ? safeUrl(location.image) : undefined}
        text={
          location?.upcoming
            ? "Register your interest to hear when this location launches."
            : undefined
        }
      />
      <section className="shell section">
        {location?.upcoming ? (
          <div className="enquiry-layout coming-layout">
            <div>
              <h2>Register your interest in {location.name}</h2>
            </div>
            <div className="form-panel">
              <Enquiry
                locations={places}
                location={location.slug}
                intent="interest"
              />
            </div>
          </div>
        ) : (
          <>
            {children.length > 0 && (
              <div className="detail-links" style={{ marginBottom: 16 }}>
                {children.map((place) => (
                  <Link
                    key={place.slug}
                    className="button small outline"
                    href={locationPath(place)}
                  >
                    {place.name}
                  </Link>
                ))}
              </div>
            )}
            <div className="desktop-filters">{filterForm}</div>
            <MobileFilters
              key={JSON.stringify(query)}
              count={activeFilters.length}
            >
              {filterForm}
            </MobileFilters>
            <div className="result-head">
              <p role="status">
                <strong>{matches.length}</strong>{" "}
                {matches.length === 1 ? "project" : "projects"} found
              </p>
              {filtered && <Link href={path}>Clear filters</Link>}
            </div>
            {activeFilters.length > 0 && (
              <ul aria-label="Active filters" className="filter-chips">
                {activeFilters.map(({ key, label }) => (
                  <li key={key}>
                    <Link
                      href={filterHref(path, query, 1, key)}
                      prefetch={false}
                      aria-label={`Remove filter: ${label}`}
                    >
                      {label} <X size={15} aria-hidden="true" />
                    </Link>
                  </li>
                ))}
              </ul>
            )}
            {matches.length ? (
              <ProjectGrid
                projects={matches.slice((page - 1) * 9, page * 9)}
                locations={places}
              />
            ) : (
              <div className="empty-inline">
                <h3>
                  {filtered
                    ? "No projects match your search"
                    : "No projects are currently listed"}
                </h3>
                <p>
                  {filtered
                    ? "Change your filters or clear them to see more properties."
                    : "Explore another location or tell us what you are looking for."}
                </p>
                <Link
                  className="view-all"
                  href={filtered ? path : "/contact-us#enquiry"}
                >
                  {filtered ? "Clear all filters" : "Talk to an advisor"}
                </Link>
              </div>
            )}
            {pages > 1 && (
              <nav className="paging" aria-label="Property results pages">
                {page > 1 && (
                  <Link
                    className="button small outline"
                    href={filterHref(path, query, page - 1)}
                  >
                    Previous
                  </Link>
                )}
                <span>
                  Page {page} of {pages}
                </span>
                {page < pages && (
                  <Link
                    className="button small outline"
                    href={filterHref(path, query, page + 1)}
                  >
                    Next
                  </Link>
                )}
              </nav>
            )}
          </>
        )}
      </section>
    </>
  );
}
