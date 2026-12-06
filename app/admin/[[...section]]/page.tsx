import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Role, type Location, type Project } from "@prisma/client";
import { AdminForm, LoginForm } from "@/components/admin-form";
import {
  canAccess,
  leadFilters,
  leadScope,
  moduleSlug,
  modules,
} from "@/lib/admin";
import { statuses, title, types } from "@/lib/catalog";
import { db } from "@/lib/db";
import { get, type Query } from "@/lib/filter";
import { currentUser } from "@/lib/security";
import { signOut } from "../actions";

export const metadata: Metadata = {
  title: "Admin Dashboard",
  robots: { index: false, follow: false },
};
type Props = {
  params: Promise<{ section?: string[] }>;
  searchParams: Promise<Query>;
};
type User = NonNullable<Awaited<ReturnType<typeof currentUser>>>;

function TextField({
  name,
  value,
  label,
  type = "text",
  required = false,
  readOnly = false,
}: {
  name: string;
  value?: string | number | null;
  label?: string;
  type?: string;
  required?: boolean;
  readOnly?: boolean;
}) {
  return (
    <label>
      {label ?? title(name)}
      <input
        name={name}
        type={type}
        defaultValue={value ?? ""}
        required={required}
        readOnly={readOnly}
        autoComplete={type === "password" ? "new-password" : undefined}
      />
    </label>
  );
}
function Select({
  name,
  value,
  options,
  label,
  blank,
}: {
  name: string;
  value?: string | null;
  options: (string | { value: string; label: string })[];
  label?: string;
  blank?: string;
}) {
  return (
    <label>
      {label ?? title(name)}
      <select name={name} defaultValue={value ?? ""}>
        {blank && <option value="">{blank}</option>}
        {options.map((item) => {
          const option =
            typeof item === "string" ? { value: item, label: item } : item;
          return (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          );
        })}
      </select>
    </label>
  );
}
function Flag({ name, value }: { name: string; value?: boolean }) {
  return (
    <label className="check">
      <input type="checkbox" name={name} defaultChecked={value} />
      {title(name)}
    </label>
  );
}
function Editor({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <details className="admin-card">
      <summary>{title}</summary>
      {children}
    </details>
  );
}
const locationOptions = (locations: Location[]) =>
  locations.map((place) => ({ value: place.slug, label: place.name }));
const teamsFor = (locations: Location[]) =>
  [...new Set(locations.map((place) => place.team))].sort();

function ProjectEditor({
  project,
  places,
  developers,
  mayDelete,
}: {
  project?: Project;
  places: Location[];
  developers: string[];
  mayDelete: boolean;
}) {
  return (
    <Editor
      title={
        project
          ? project.name + (project.published ? " · Published" : " · Draft")
          : "Add project"
      }
    >
      <AdminForm section="Projects" id={project?.slug} deletable={mayDelete}>
        <div className="admin-fields">
          <TextField
            name="slug"
            value={project?.slug}
            required
            readOnly={Boolean(project)}
          />
          <TextField name="name" value={project?.name} required />
          <label>
            Developer
            <input
              name="developer"
              defaultValue={project?.developer ?? ""}
              list={(project?.slug ?? "new") + "-developers"}
              required
            />
            <datalist id={(project?.slug ?? "new") + "-developers"}>
              {developers.map((developer) => (
                <option key={developer} value={developer} />
              ))}
            </datalist>
          </label>
          <Select
            name="locationSlug"
            label="Location"
            value={project?.locationSlug}
            options={locationOptions(places)}
          />
          <TextField name="locality" value={project?.locality} />
          <Select
            name="type"
            value={project?.type}
            options={types}
            blank="Select a type"
          />
          <TextField name="bhk" label="BHK" value={project?.bhk} />
          <TextField
            name="price"
            label="Starting price in INR"
            type="number"
            value={project?.price}
          />
          <TextField name="size" value={project?.size} />
          <TextField name="status" value={project?.status} />
          <TextField
            name="rera"
            label="RERA registration"
            value={project?.rera}
          />
          <TextField
            name="image"
            label="Cover image URL"
            value={project?.image}
          />
        </div>
        <label>
          Project details JSON
          <textarea
            name="details"
            defaultValue={JSON.stringify(project?.details ?? {}, null, 2)}
          />
        </label>
        <p className="muted">
          Use Media Library URLs for images, brochures and plans. Supported
          details keys include overview, gallery, highlights, landArea, units,
          configurations, floorPlan, masterPlan, amenities, locationAdvantages,
          connectivity, coordinates, possession, brochure, faq, seoTitle and
          seoDescription.
        </p>
        <div className="detail-links">
          <Flag name="featured" value={project?.featured} />
          <Flag name="published" value={project?.published} />
          <Flag name="demo" value={project?.demo} />
        </div>
      </AdminForm>
    </Editor>
  );
}
function BranchFields({ place }: { place?: Location }) {
  return (
    <>
      <TextField name="address" value={place?.address} />
      <TextField name="phone" type="tel" value={place?.phone} />
      <TextField name="whatsapp" type="tel" value={place?.whatsapp} />
    </>
  );
}
function LocationEditor({
  place,
  places,
}: {
  place?: Location;
  places: Location[];
}) {
  return (
    <Editor title={place?.name ?? "Add location"}>
      <AdminForm section="Locations" id={place?.slug}>
        <div className="admin-fields">
          <TextField
            name="slug"
            value={place?.slug}
            required
            readOnly={Boolean(place)}
          />
          <TextField name="name" value={place?.name} required />
          <Select
            name="parent"
            value={place?.parent}
            blank="Top-level location"
            options={locationOptions(
              places.filter(
                (item) => !item.parent && item.slug !== place?.slug,
              ),
            )}
          />
          <TextField
            name="team"
            label="Lead assignment team"
            value={place?.team}
            required
          />
          <TextField
            name="image"
            label="Location image URL"
            value={place?.image}
          />
          <BranchFields place={place} />
        </div>
        <div className="detail-links">
          <Flag name="active" value={place?.active ?? true} />
          <Flag name="upcoming" value={place?.upcoming} />
        </div>
      </AdminForm>
    </Editor>
  );
}
async function Leads({ user, query }: { user: User; query: Query }) {
  const where = { AND: [leadScope(user), leadFilters(query)] };
  const count = await db.lead.count({ where });
  const total = Math.max(1, Math.ceil(count / 30));
  const page = Math.min(
    total,
    Math.max(1, Number.parseInt(get(query, "page"), 10) || 1),
  );
  const [leads, places, projects] = await Promise.all([
    db.lead.findMany({
      where,
      take: 30,
      skip: (page - 1) * 30,
      include: { history: { orderBy: { createdAt: "desc" } } },
      orderBy: { createdAt: "desc" },
    }),
    db.location.findMany({ orderBy: { name: "asc" } }),
    db.project.findMany({
      select: { slug: true, name: true },
      orderBy: { name: "asc" },
    }),
  ]);
  const params = new URLSearchParams(
    ["location", "project", "source", "day", "status"].flatMap((key) =>
      get(query, key) ? [[key, get(query, key)]] : [],
    ),
  );
  const pageHref = (number: number) =>
    "/admin/leads?" +
    new URLSearchParams([...params, ["page", String(number)]]);
  return (
    <>
      <form className="filters" action="/admin/leads" method="get">
        <Select
          name="location"
          value={get(query, "location")}
          options={locationOptions(places)}
          blank="All locations"
        />
        <Select
          name="project"
          value={get(query, "project")}
          options={projects.map((project) => ({
            value: project.slug,
            label: project.name,
          }))}
          blank="All projects"
        />
        <TextField
          name="day"
          label="Date (IST)"
          type="date"
          value={get(query, "day")}
        />
        <TextField name="source" value={get(query, "source")} />
        <Select
          name="status"
          value={get(query, "status")}
          options={statuses}
          blank="All statuses"
        />
        <button className="button small">Apply filters</button>
        <Link href="/admin/leads" className="button small outline">
          Clear filters
        </Link>
        {user.role !== "SALES" && (
          <a
            href={"/api/admin/leads/export?" + params}
            className="button small outline"
          >
            Export CSV
          </a>
        )}
      </form>
      <p>
        {count} {count === 1 ? "lead" : "leads"}
      </p>
      <div>
        {leads.map((lead) => (
          <Editor key={lead.id} title={lead.name + " · " + lead.status}>
            <p>
              {lead.phone}
              {lead.email && " · " + lead.email}
            </p>
            <p>
              {[
                places.find((place) => place.slug === lead.locationSlug)?.name,
                lead.projectName,
                lead.budget,
                lead.source,
                lead.intent,
                lead.team,
              ]
                .filter(Boolean)
                .join(" · ")}
            </p>
            <time dateTime={lead.createdAt.toISOString()}>
              {lead.createdAt.toLocaleString("en-IN", {
                timeZone: "Asia/Kolkata",
              })}{" "}
              IST
            </time>
            <AdminForm id={lead.id} section="Leads">
              <Select name="status" value={lead.status} options={statuses} />
              {user.role === "SUPER_ADMIN" && (
                <Select
                  name="team"
                  value={lead.team}
                  options={[...new Set([lead.team, ...teamsFor(places)])]}
                />
              )}
              <label>
                Follow-up remarks
                <textarea name="remark" maxLength={2000} />
              </label>
            </AdminForm>
            {lead.history.length > 0 && (
              <details>
                <summary>Lead history</summary>
                <ul>
                  {lead.history.map((entry) => (
                    <li key={entry.id}>
                      {entry.createdAt.toLocaleString("en-IN", {
                        timeZone: "Asia/Kolkata",
                      })}{" "}
                      IST · {entry.actor} · {entry.status} · {entry.team}
                      {entry.remark && " · " + entry.remark}
                    </li>
                  ))}
                </ul>
              </details>
            )}
          </Editor>
        ))}
      </div>
      {total > 1 && (
        <nav className="paging" aria-label="Lead pages">
          {page > 1 && <Link href={pageHref(page - 1)}>Previous</Link>}
          <span>
            Page {page} of {total}
          </span>
          {page < total && <Link href={pageHref(page + 1)}>Next</Link>}
        </nav>
      )}
    </>
  );
}
const hints: Record<string, string> = {
  Developers:
    "Set confirmed to true only for an approved partnership. Supply image for an approved logo and description if needed.",
  "Exclusive Offers":
    "Use description, originalPrice, offerPrice and validUntil. Prices are positive INR numbers. Use an ISO timestamp with timezone for validUntil.",
  Blogs:
    "Use description for the summary, body for paragraphs separated by blank lines, and image for a cover.",
  Testimonials:
    "Use description for an approved quote and title for the approved attribution.",
  "Website Settings":
    "Use gtm for a GTM container ID, defaultBranch for a location slug, and social for an object mapping social names to HTTPS URLs.",
  "SEO Settings":
    "Use path for the canonical path, title for the page title, and description for the meta description.",
};
async function ModuleBody({
  section,
  user,
  query,
}: {
  section: string;
  user: User;
  query: Query;
}) {
  if (section === "Overview") {
    const count = await db.lead.count({ where: leadScope(user) });
    const projects = await db.project.count({ where: { published: true } });
    const locations = await db.location.count({ where: { active: true } });
    return (
      <div className="content-grid">
        <div className="content-card">
          <h3>Published projects</h3>
          <strong>{projects}</strong>
        </div>
        <div className="content-card">
          <h3>Active locations</h3>
          <strong>{locations}</strong>
        </div>
        {canAccess(user.role, "Leads") && (
          <div className="content-card">
            <h3>Visible leads</h3>
            <strong>{count}</strong>
          </div>
        )}
      </div>
    );
  }
  if (section === "Leads") return <Leads user={user} query={query} />;
  if (section === "Projects") {
    const [projects, places, records] = await Promise.all([
      db.project.findMany({ orderBy: { name: "asc" } }),
      db.location.findMany({ orderBy: { name: "asc" } }),
      db.content.findMany({
        where: { kind: "Developers" },
        select: { title: true },
      }),
    ]);
    const developers = [
      ...new Set([
        ...records.map((record) => record.title),
        ...projects.map((project) => project.developer),
      ]),
    ].sort();
    return (
      <div>
        <ProjectEditor
          places={places}
          developers={developers}
          mayDelete={false}
        />
        {projects.map((project) => (
          <ProjectEditor
            key={project.slug}
            project={project}
            places={places}
            developers={developers}
            mayDelete={user.role === "SUPER_ADMIN"}
          />
        ))}
      </div>
    );
  }
  if (["Locations", "Branches", "User Management"].includes(section)) {
    const places = await db.location.findMany({ orderBy: { name: "asc" } });
    if (section === "Locations")
      return (
        <div>
          <LocationEditor places={places} />
          {places.map((place) => (
            <LocationEditor key={place.slug} place={place} places={places} />
          ))}
        </div>
      );
    if (section === "Branches")
      return (
        <div>
          {places
            .filter(
              (place) =>
                user.role === "SUPER_ADMIN" || place.team === user.team,
            )
            .map((place) => (
              <Editor key={place.slug} title={place.name}>
                <AdminForm section={section} id={place.slug}>
                  <BranchFields place={place} />
                </AdminForm>
              </Editor>
            ))}
        </div>
      );
    const users = await db.user.findMany({
      select: { id: true, email: true, role: true, team: true, active: true },
      orderBy: { email: "asc" },
    });
    return (
      <div>
        {[null, ...users.filter((item) => item.id !== user.id)].map((item) => (
          <Editor key={item?.id ?? "new"} title={item?.email ?? "Add user"}>
            <AdminForm section={section} id={item?.id}>
              <TextField
                name="email"
                type="email"
                value={item?.email}
                required
              />
              <TextField
                name="password"
                label={item ? "New password (optional)" : "Password"}
                type="password"
                required={!item}
              />
              <Select
                name="role"
                value={item?.role ?? "SALES"}
                options={Object.values(Role)}
              />
              <Select
                name="team"
                value={item?.team}
                blank="No team"
                options={teamsFor(places)}
              />
              <Flag name="active" value={item?.active ?? true} />
            </AdminForm>
          </Editor>
        ))}
      </div>
    );
  }
  if (section === "Media Library") {
    const media = await db.media.findMany({
      select: { id: true, name: true },
      orderBy: { createdAt: "desc" },
    });
    return (
      <div>
        <Editor title="Upload media">
          <AdminForm section={section} actionText="Upload">
            <label>
              JPEG, PNG, WebP or PDF up to 3 MB
              <input
                type="file"
                name="file"
                accept="image/jpeg,image/png,image/webp,application/pdf"
                required
              />
            </label>
          </AdminForm>
        </Editor>
        {media.map((item) => (
          <Editor key={item.id} title={item.name}>
            <p>
              <a className="view-all" href={"/api/media/" + item.id}>
                {"/api/media/" + item.id}
              </a>
            </p>
            <AdminForm
              section={section}
              id={item.id}
              deletable
              actionText="Upload"
            >
              <label>
                New file
                <input
                  type="file"
                  name="file"
                  accept="image/jpeg,image/png,image/webp,application/pdf"
                  required
                />
              </label>
            </AdminForm>
          </Editor>
        ))}
      </div>
    );
  }
  const items = await db.content.findMany({
    where: { kind: section },
    orderBy: { title: "asc" },
  });
  return (
    <div>
      {[null, ...items].map((item) => (
        <Editor key={item?.id ?? "new"} title={item?.title ?? "Add item"}>
          <AdminForm section={section} id={item?.id} deletable>
            <TextField name="title" value={item?.title} required />
            <label>
              Content JSON
              <textarea
                name="data"
                defaultValue={JSON.stringify(item?.data ?? {}, null, 2)}
              />
            </label>
            <p className="muted">{hints[section]}</p>
            <Flag name="published" value={item?.published} />
          </AdminForm>
        </Editor>
      ))}
    </div>
  );
}
export default async function AdminPage({ params, searchParams }: Props) {
  const [{ section }, query, user] = await Promise.all([
    params,
    searchParams,
    currentUser(),
  ]);
  if (!user)
    return (
      <div className="shell section rich">
        <h1 style={{ marginBottom: 18 }}>Admin Sign In</h1>
        <LoginForm />
      </div>
    );
  const name = !section
    ? "Overview"
    : section.length === 1
      ? modules.find((module) => moduleSlug(module) === section[0])
      : undefined;
  if (!name || !canAccess(user.role, name)) notFound();
  return (
    <div className="shell section admin">
      <div className="result-head">
        <h1>Admin Dashboard</h1>
        <form action={signOut}>
          <button className="button small outline">Sign out</button>
        </form>
      </div>
      <nav className="admin-nav" aria-label="Admin modules">
        {modules
          .filter((module) => canAccess(user.role, module))
          .map((module) => (
            <Link
              key={module}
              aria-current={name === module ? "page" : undefined}
              href={
                module === "Overview"
                  ? "/admin"
                  : "/admin/" + moduleSlug(module)
              }
            >
              {module}
            </Link>
          ))}
      </nav>
      <h2>{name}</h2>
      <ModuleBody section={name} user={user} query={query} />
    </div>
  );
}
