import { test } from "node:test";
import assert from "node:assert/strict";
import {
  demonstrationProjects,
  locationPath,
  locations,
  whatsappLink,
} from "../lib/catalog";
import { filterHref, filterProjects } from "../lib/filter";
import { canAccess, leadScope } from "../lib/admin";
import { csvCell, enquirySchema } from "../lib/lead";
import { hashPassword, verifyPassword } from "../lib/password";

test("regional filtering includes children and keeps other cities out", () => {
  assert.equal(locationPath(locations.find(item => item.slug === "bangalore")!), "/karnataka/bangalore");
  assert.equal(filterProjects(demonstrationProjects, { location: "karnataka" }, locations).length, 3);
  assert.equal(
    filterProjects(demonstrationProjects, { location: "tamil-nadu" }, locations)
      .length,
    3,
  );
  assert.deepEqual(
    filterProjects(
      demonstrationProjects,
      { location: "hyderabad" },
      locations,
    ).map((project) => project.slug),
    ["godrej-epoque"],
  );
  assert.equal(
    filterProjects(demonstrationProjects, { location: "mumbai" }, locations)
      .length,
    0,
  );
  assert.equal(
    locationPath(locations.find((item) => item.slug === "chennai")!),
    "/tamil-nadu/chennai",
  );
});

test("unknown demo prices never match budget filters and bands join at their boundaries", () => {
  const projects = [
    ...demonstrationProjects,
    { ...demonstrationProjects[0], price: 10000000, slug: "configured" },
  ];
  assert.equal(
    filterProjects(projects, { budget: "50l-1cr" }, locations).length,
    0,
  );
  assert.deepEqual(
    filterProjects(projects, { budget: "1cr-2cr" }, locations).map(
      (item) => item.slug,
    ),
    ["configured"],
  );
  assert.equal(
    filterProjects(projects, { sort: "price-desc" }, locations)[0].slug,
    "configured",
  );
});

test("enquiries require consent, reject bot fields and normalize international numbers", () => {
  const lead = {
    name: "Alex Doe",
    phone: "+44 (7700) 900123",
    location: "dubai",
    consent: true,
    attribution: { utm_source: "newsletter", private_field: "discard" },
  };
  const parsed = enquirySchema.parse(lead);
  assert.equal(parsed.phone, "+447700900123");
  assert.deepEqual(parsed.attribution, { utm_source: "newsletter" });
  assert.equal(
    enquirySchema.safeParse({ ...lead, consent: false }).success,
    false,
  );
  assert.equal(
    enquirySchema.safeParse({ ...lead, website: "bot" }).success,
    false,
  );
  assert.equal(
    enquirySchema.safeParse({ ...lead, phone: "9876543210" }).success,
    false,
  );
});

test("lead access is scoped, spreadsheet formulas escape and missing numbers do not create WhatsApp links", () => {
  assert.equal(canAccess("MARKETING", "Leads"), false);
  assert.equal(canAccess("SALES", "Projects"), false);
  assert.deepEqual(leadScope({ role: "SALES", team: "Hyderabad sales" }), {
    team: "Hyderabad sales",
  });
  assert.deepEqual(leadScope({ role: "SALES", team: null }), {
    id: { in: [] },
  });
  assert.equal(csvCell("=1+1"), '"\'=1+1"');
  assert.equal(whatsappLink(null, "Goa"), undefined);
});

test("password hashes are salted and check the supplied password", async () => {
  const first = await hashPassword("PropFinder test password");
  const second = await hashPassword("PropFinder test password");
  assert.notEqual(first, second);
  assert.equal(await verifyPassword("PropFinder test password", first), true);
  assert.equal(await verifyPassword("incorrect password", first), false);
});

test("listing URLs retain active filters and drop blank values and removed filters", () => {
  assert.equal(
    filterHref("/properties", { q: " Lake view ", locality: "", page: "6" }),
    "/properties?q=Lake+view",
  );
  assert.equal(
    filterHref(
      "/bangalore",
      { budget: "1cr-2cr", type: "Apartment" },
      1,
      "budget",
    ),
    "/bangalore?type=Apartment",
  );
  assert.equal(
    filterHref("/properties", { sort: "price-asc" }, 2),
    "/properties?sort=price-asc&page=2",
  );
});
