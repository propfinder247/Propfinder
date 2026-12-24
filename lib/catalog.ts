export const companyEmail = "info@propfinder.org.in";
export const types = ["Apartment", "Villa", "Plot", "Commercial", "Luxury"];
export const budgets = [
  { value: "under-50l", label: "Under ₹50 Lakhs", min: 0, max: 5000000 },
  {
    value: "50l-1cr",
    label: "₹50 Lakhs – ₹1 Crore",
    min: 5000000,
    max: 10000000,
  },
  {
    value: "1cr-2cr",
    label: "₹1 Crore – ₹2 Crores",
    min: 10000000,
    max: 20000000,
  },
  {
    value: "2cr-5cr",
    label: "₹2 Crores – ₹5 Crores",
    min: 20000000,
    max: 50000001,
  },
  { value: "above-5cr", label: "Above ₹5 Crores", min: 50000001 },
];
export const statuses = [
  "New Lead",
  "Contacted",
  "Interested",
  "Follow-up",
  "Site Visit Scheduled",
  "Site Visit Completed",
  "Booked",
  "Not Interested",
];
export const locations = [
  { slug: "karnataka", name: "Karnataka", team: "Bangalore sales" },
  { slug: "bangalore", name: "Bangalore", parent: "karnataka", team: "Bangalore sales" },
  { slug: "tamil-nadu", name: "Tamil Nadu", team: "Tamil Nadu sales" },
  {
    slug: "chennai",
    name: "Chennai",
    parent: "tamil-nadu",
    team: "Tamil Nadu sales",
  },
  {
    slug: "coimbatore",
    name: "Coimbatore",
    parent: "tamil-nadu",
    team: "Tamil Nadu sales",
  },
  { slug: "hyderabad", name: "Hyderabad", team: "Hyderabad sales" },
  { slug: "mumbai", name: "Mumbai", team: "Mumbai sales" },
  {
    slug: "goa",
    name: "Goa",
    team: "Upcoming location interest",
    upcoming: true,
  },
  {
    slug: "dubai",
    name: "Dubai",
    team: "Upcoming location interest",
    upcoming: true,
  },
].map((location, index) => ({
  active: true,
  parent: null,
  upcoming: false,
  image: `/images/city-${[0, 0, 1, 1, 3, 4, 5, 6, 7][index]}.webp`,
  phone: null,
  whatsapp: null,
  address: null,
  ...location,
}));
export const demonstrationProjects = [
  ["nambiar-district-25", "Nambiar District 25", "Nambiar Group", "bangalore"],
  [
    "abhee-celestial-city",
    "Abhee Celestial City",
    "Abhee Ventures",
    "bangalore",
  ],
  ["mahindra-blossom", "Mahindra Blossom", "Mahindra Lifespaces", "bangalore"],
  ["tvs-emerald-avalon", "TVS Emerald Avalon", "TVS Emerald", "chennai"],
  ["brigade-vaanagaram", "Brigade Vaanagaram", "Brigade Group", "chennai"],
  [
    "godrej-premium-plots",
    "Godrej Premium Plots",
    "Godrej Properties",
    "coimbatore",
  ],
  ["godrej-epoque", "Godrej Epoque", "Godrej Properties", "hyderabad"],
].map(([slug, name, developer, locationSlug], index) => ({
  slug,
  name,
  developer,
  locationSlug,
  demo: true,
  published: true,
  featured: index < 3,
  locality: null,
  type: null,
  bhk: null,
  price: null,
  size: null,
  status: null,
  rera: null,
  image: null,
  details: {},
  createdAt: new Date(0),
}));
export const locationPath = (location: {
  slug: string;
  parent?: string | null;
}) => "/" + [location.parent, location.slug].filter(Boolean).join("/");
export const money = (value: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value);
export const whatsappLink = (
  number: string | null | undefined,
  location: string,
  project?: string,
) =>
  number
    ? `https://wa.me/${number.replace(/\D/g, "")}?text=${encodeURIComponent(project ? `Hi PropFinder, I am interested in ${project} located in ${location}. Please share the price, brochure and availability details.` : `Hi PropFinder, I am interested in properties in ${location}.`)}`
    : undefined;
export const utmKeys = [
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_content",
  "utm_term",
];
export const title = (value: string) =>
  value
    .replace(/([A-Z])/g, " $1")
    .replace(/^./, (first) => first.toUpperCase());
