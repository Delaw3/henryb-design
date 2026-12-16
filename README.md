# HenryB Designs — Website

The studio website for **HenryB Designs Ltd**, an interior architecture and home-finishing
business in Awka, Nigeria. Built on **Next.js 16 (App Router)** with a MongoDB Atlas backend.

## Stack

- Next.js 16 (App Router, JavaScript) · React 19 · Server Components by default
- MongoDB Atlas + Mongoose 9 (database `henryb`)
- Tailwind CSS v4 (via `@tailwindcss/postcss`), Framer Motion, `yet-another-react-lightbox`
- Photography served from the existing Supabase Storage bucket

## Architecture

```
app/            App Router pages + POST /api/inquiries
components/     UI (server components; client only where interaction is needed)
lib/
  mongodb.js    cached Mongoose connection (server-only)
  projects.js   data-access layer used by every page/component
  rate-limit.js persistent, MongoDB-backed rate limiting
models/         Project · Category · Inquiry · SiteSetting (+ RateLimit)
scripts/        db-extract.mjs · db-seed.mjs · db-verify.mjs
data/           original dataset, seed JSON, category labels, static site settings
```

`lib/projects.js` maps MongoDB documents to the same plain shape the UI has always used:

```js
{ id, key, slug, title, description, image, category, featured, position }
```

`key` and `slug` are identical (derived from the image path) and remain the identifier used by
deep links such as `/projects?project=<key>`.

## Environment

`.env.local` (never committed — ignored by Git):

```
MONGODB_URI=mongodb+srv://<user>:<password>@<cluster>.mongodb.net/henryb
# optional
MONGODB_DB=henryb
RATE_LIMIT_SALT=<random string>
NEXT_PUBLIC_SITE_URL=https://your-domain.com
```

Add the same variables in **Vercel → Project → Settings → Environment Variables** for
**Production** and **Preview**, and keep them available to the build step — the homepage and
portfolio are prerendered/ISR, so the build connects to Atlas. Use a database user scoped to
`readWrite` on `henryb` only, and allow Vercel egress in Atlas Network Access.

If Atlas is briefly unreachable during a deployment, the build fails fast after retrying;
redeploy once connectivity is restored.

## Database workflow

```bash
npm install
npm run db:extract   # data/projectsData.js -> data/projects.seed.json (155 records)
npm run db:seed      # idempotent upsert of 11 categories + 155 projects by imageUrl
npm run db:verify    # acceptance checks: counts, featured, duplicates, indexes
npm run dev
```

Seeding prints the target database and existing collection counts first, only writes documents
belonging to the seed, and reports `new / updated / unchanged`. Running it twice changes nothing.

## API

`POST /api/inquiries` — the only public write endpoint (Node runtime).

- validates name, email, phone and message server-side; rejects malformed JSON and oversized bodies
- honeypot field (`website`) silently drops bots
- persistent rate limit: 5 submissions per client per 10 minutes, stored in MongoDB and
  auto-expired by a TTL index (a managed limiter such as Upstash or the Vercel Firewall can be
  layered in front without changing the route)
- writes to `inquiries` with `status: "new"` and returns 201 on success
- there is no public read endpoint — inquiries are managed in Atlas Data Explorer

## Scripts

```bash
npm run dev · npm run build · npm start · npm run lint
npm run db:extract · npm run db:seed · npm run db:verify
```

## Notes

- No admin dashboard or authentication yet — records are managed in Atlas Data Explorer.
- The contact form stores enquiries; email notifications are a later phase.
- `NEXT_PUBLIC_SITE_URL` only affects canonical URLs, `sitemap.xml` and `robots.txt`.
