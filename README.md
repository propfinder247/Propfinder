# PropFinder

PropFinder is a multi-market real estate catalogue and lead-management application. The Next.js App Router application lives at the repository root. The original static website is still available in `dist/`.

## Implementation checklist

- Preserve the existing static site and scaffold the server-backed application.
- Build the responsive design system, city catalogue, project pages and enquiry flow.
- Establish PostgreSQL storage, team routing, access controls and administration.
- Add search metadata, delivery hooks, consent controls and operational documentation.
- Run the automated checks below, then repeat the browser and integration checklist on the deployed domain.

## Local setup

Use Node.js 22.16 or newer, npm and PostgreSQL. Run these commands from the repository root.

```sh
npm ci
cp .env.example .env
```

On PowerShell, use `Copy-Item .env.example .env`. Create a PostgreSQL database, put its connection string in `DATABASE_URL`, set `SITE_URL` to the exact browser origin, and set `LEAD_HASH_SECRET` to a random value of at least 32 characters. Generate one with `node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"`. Set `ADMIN_EMAIL` and `ADMIN_PASSWORD` before seeding. Use a unique password of at least 14 characters.

```sh
npx prisma migrate deploy
npx prisma generate
npm run db:seed
npm run dev
```

Open `http://localhost:3000` and `http://localhost:3000/admin`. Seeding preserves existing records, including the administrator password. Without a database URL, public browsing uses the demonstration catalogue and enquiry submission returns a service-unavailable response.

## Catalogue and operations

- **Locations** controls active and upcoming markets, parent/child city pages, team routing, images and contact fields. Team changes apply to future leads. Use **Leads** to reassign existing records.
- **Projects** has draft, publish, feature and demonstration controls. Enter current verified prices in whole INR. Keep any unverified fields blank. Record locations and approved media before publication.
- **Media Library** accepts JPEG, PNG, WebP and PDF files up to 3 MB. Copy the resulting path into the project or content editor. Files in this library are public. Upload only approved public assets.
- **Branches** controls call and WhatsApp numbers and branch addresses. Enter phone numbers including their country code. A child city inherits parent contact details when its own contact fields are blank.
- **Leads** shows assigned leads, follow-up history and filters. Super Admin can reassign a lead to a configured team. Super Admin and Branch Manager can export their visible leads.
- **User Management** controls account roles and team membership. Super Admin can administer the entire application. Marketing can manage public content. Branch Managers can manage their branch and leads. Sales can work with leads assigned to their team.
- **Website Settings** holds the GTM container ID in `gtm`, default branch slug in `defaultBranch`, and public social links in `social`. Set `contactWhatsApp` to the company’s WhatsApp number in international format and `social.Instagram` to the profile URL. `CONTACT_WHATSAPP` and `CONTACT_INSTAGRAM` provide environment defaults. Publish one active record. **SEO Settings** accepts per-path title and description overrides.
- **Developers** only publishes an item in the partner section after its `confirmed` value is set to true. Obtain approval for names and logos before publishing. **Exclusive Offers** supports original and offer prices in INR and an ISO timestamp with a timezone for offer validity.
- Project and location slugs remain stable after creation. A location can have one level of child cities. For a location change that alters an existing address, handle redirects at the deployment proxy.

## Analytics and CRM

Configure GA4, Google Ads, Meta Pixel and Microsoft Clarity tags through the GTM container. The site loads GTM after the visitor allows analytics in Privacy preferences. Create triggers for `property_view`, `location_selected`, `property_search`, `filter_applied`, `enquiry_started`, `generate_lead`, `whatsapp_click`, `call_click`, `brochure_download` and `site_visit_requested`. Lead events expose the server-confirmed lead ID as `event_id` for deduplication. Keep enhanced conversions and automatic form scraping disabled. Optional campaign attribution uses a session-scoped UTM allowlist.

Set `CRM_WEBHOOK_URL` and `CRM_WEBHOOK_SECRET` to deliver newly saved leads to an authorised CRM endpoint. The endpoint should validate the hex HMAC-SHA256 signature in `X-PropFinder-Signature` over the raw body and deduplicate using `Idempotency-Key`. Delivery is attempted once after persistence. Monitor delivery failures and reconcile from the database or CSV. For server-side conversion routing, set `CONVERSION_WEBHOOK_URL` and `CONVERSION_WEBHOOK_SECRET` to an authorised endpoint such as a server-side tag manager. It receives a signed, consent-gated Lead event with the same event ID as the browser and no customer contact details. Configure the downstream Meta Conversions API connector with your approved matching and consent strategy. The site does not send directly to Meta.

## Production deployment

1. Provision an HTTPS Node.js host and a managed PostgreSQL instance with backups and encryption at rest. Use distinct database credentials for deployment and runtime where supported. Restrict database network access.
2. Set production environment variables through the host secret manager. Set `SITE_URL` to the public HTTPS origin. Set `TRUSTED_CLIENT_IP_HEADER` only to a header the hosting proxy overwrites.
3. Run `npm ci`, `npx prisma migrate deploy`, and `npm run build`. Seed once to create initial locations and the administrator. Set `SEED_DEMO=false` to omit demonstration projects and starter articles. Clear the initial administrator password environment value after seeding. Run `npm start` behind the HTTPS proxy.
4. Publish verified projects, developer assets, offers and branch details. Set an appropriate database backup and enquiry retention policy. Have the business review the privacy policy and marketing disclaimer for its actual processing and operating locations.
5. Schedule removal of expired `RateLimit` and `Session` rows. Keep lead and media storage access restricted to the designated operators. Use managed object storage if media volume outgrows the database-backed library.
6. Validate the live sitemap, robots rules, HTTPS redirects, branch handoffs, CRM delivery and event deduplication before opening public traffic.

## Verification checklist

```sh
npm run lint
npm run type-check
npm test
npm run build
```

- Inspect the homepage and catalogue at 320, 375, 390, 430, 768, 1024, 1440 and 1920 px. Check the sticky header, mobile menu, filter sheet, keyboard focus, image clipping and bottom safe area.
- Verify city isolation, Tamil Nadu child routes, Mumbai’s empty catalogue, Goa and Dubai interest forms, shareable filters and canonical/noindex tags.
- Submit a test enquiry using an international number, repeat it and verify that the lead appears once with timestamp, consent, attribution and the expected team. Confirm that a database failure never produces a successful response.
- Verify that each account has the expected module and lead scope. Check reassignment, history, CSV filters, media uploads and project publication.
- Use Lighthouse and browser accessibility tools on a production build with deployment imagery and third-party tracking configured. Check LCP, INP and CLS with realistic network settings.

City photograph credits are available from the site footer. The homepage reuses the architectural hero photograph from the existing static site.


The city-level demo assignments use the project or developer’s published location context. [TVS Emerald Avalon](https://www.tvsemerald.com/lp/tvs-emerald-avalon-2bhk/) · [Brigade Vaanagaram location](https://chennai.brigadevanagaram.co.in/) · [Godrej Properties Coimbatore announcement](https://nsearchives.nseindia.com/corporate/GODREJPROP_13032026053807_SEIntimationPR13032026.pdf)
