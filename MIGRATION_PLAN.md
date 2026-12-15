# HenryB Designs — Next.js Migration + Backend + DB Seed Plan

> **Status:** PLANNED — not started. No code has been changed yet.
> **Database decision:** **MongoDB Atlas + Mongoose** (images stay in the existing Supabase Storage bucket).
> **Audience:** any developer or AI agent picking this up later.
> **Goal:** convert this Vite + React SPA into a **Next.js (App Router)** app, add a **backend**,
> and **seed the 155 hardcoded projects** into a real database.
>
> **Read this file top to bottom before touching anything.** It contains a verified audit of the
> current code, the target architecture, the full DB schema, the seed strategy, and a phase-by-phase
> checklist with acceptance criteria.

---

## 0. TL;DR

| Item | Value |
|---|---|
| Feasibility | **High.** Small app, no server logic, no auth, no forms today |
| Surface area | 11 components, ~830 LOC, 2 routes (`/`, `/projects`), 1 data file |
| Static records to seed | **155** project objects (verified) |
| Recommended stack | **Next.js 16.5.x (App Router) + MongoDB Atlas + Mongoose + Route Handlers** |
| Estimated effort | Port ≈ 3–5 h · DB + seed ≈ 2–4 h · backend endpoints ≈ 4–6 h · polish/deploy ≈ 2–3 h |
| Total | **~1.5–2.5 working days** for one developer |
| Decisions | Database/backend stack — **decided:** MongoDB Atlas + Mongoose (§2.3); still open: admin write-access scope, contact form, project copy |

---

## 1. Verified audit of the current codebase

Environment at time of writing: Windows (VS Code), Node **v22.16.0**, npm **10.9.2**,
branch `main`, HEAD `9081675` ("Fixed the contacts").

### 1.1 File inventory (30 tracked files)

```
index.html                       ← Vite entry, <title>HenryB Designs</title>, favicon /logos.png
package.json                     ← type: module; scripts: dev/build/lint/preview
vite.config.js                   ← react() + tailwindcss() plugins
vercel.json                      ← rewrites "/(.*)" → "/"   ← DELETE for Next (breaks all routes)
eslint.config.js
README.md                        ← contains unresolved merge-conflict markers (<<<<<<< HEAD)
public/logos.png
src/main.jsx                     ← createRoot(...).render(<StrictMode><App/></StrictMode>)
src/App.jsx                      ← BrowserRouter, 3s artificial Loader, Routes: "/" and "/projects"
src/index.css                    ← Tailwind v4 import + Google Fonts @imports + custom color utilities
src/Loader.css
src/WhatsappButton.css
src/assets/assets.jsx            ← exports { logo, logos, logoWhite } from .png imports
src/data/projectsData.jsx        ← THE STATIC DATA: 155 projects, plain JS, `export default projects`
src/components/Navbar.jsx        (85)
src/components/CarouselBar.jsx   (71)
src/components/AboutUs.jsx       (48)
src/components/Projects.jsx      (56)
src/components/AllProjects.jsx   (168)  ← filters, pagination (10/page), yet-another-react-lightbox
src/components/ServicesSection.jsx (78) ← framer-motion
src/components/CACSection.jsx    (69)
src/components/ContactSection.jsx (64)
src/components/Footer.jsx        (34)
src/components/Loader.jsx        (31)
src/components/WhatsappButton.jsx (18)
```

### 1.2 Dependencies

**Used:** `react@19`, `react-dom@19`, `react-router-dom@7`, `tailwindcss@4`
(+ `@tailwindcss/postcss`, `@tailwindcss/vite`), `@heroicons/react`, `react-icons`,
`framer-motion`, `yet-another-react-lightbox`.

**Unused — DELETE during migration:** `@material-tailwind/react@2` (also incompatible with
React 19 / Tailwind v4), `swiper`. Neither is imported anywhere in `src/`.

### 1.3 Data facts (measured, not estimated)

- **155 live project records.** One extra object in the file is commented out and points at an
  `images.unsplash.com` URL — ignore it.
- **Live category counts — use these as seed acceptance criteria:**

  | category | count |
  |---|---|
  | `sitting-room` | 51 |
  | `bedroom` | 30 |
  | `wall-design` | 15 |
  | `kitchen` | 15 |
  | `exterior` | 12 |
  | `walldrope` | 9 |
  | `boutique-design` | 7 |
  | `dinning` | 6 |
  | `door-design` | 5 |
  | `ongoing` | 3 |
  | `office` | 2 |
  | **TOTAL** | **155** |

- **5 duplicated `id` values:** `76`, `88`, `103` (appears 3×), `126`, `129`.
  ⚠️ **Do NOT reuse the existing `id` as `_id`** — duplicate values would violate the unique `_id` index.
  Keep it in an unindexed `legacyId` field if provenance matters.
- **0 duplicate image URLs** (156 image lines, 156 unique) → `imageUrl` is a safe natural
  upsert key, which makes the seed idempotent/re-runnable.
- **Every `description` is an empty string** → no project copy exists; cards render blank paragraphs today.
- **Every image is a Supabase Storage public URL:**
  `https://pvjwquzgfkspweijebwb.supabase.co/storage/v1/object/public/henryB-designs/Projects/<folder>/<file>.jpg`
- Storage folder counts: sittingroom 51, bedroom 35, kitchen 15, wall-designs 15, exterior 12,
  walldrope 11, dinning 6, door 5, ongoing 3, office 2.
  ⚠️ **`boutique-design` has no folder of its own** — its 7 images live under `/bedroom/` and
  `/walldrope/`. Category ≠ storage folder. **Never infer category from the URL path.**

### 1.4 Other hardcoded content worth migrating to the `siteSettings` collection later

- 4 hero carousel images — `src/components/CarouselBar.jsx`
- CAC certificate image — `src/components/CACSection.jsx`
- Founder profile image — `src/components/AboutUs.jsx`
- Phones `07032987289`, `07064622126`, email `henrybdesignsltd@gmail.com`, address, opening hours —
  `ContactSection.jsx`, `WhatsappButton.jsx`, `Footer.jsx`

---

## 2. Target architecture

### 2.1 Recommended

```
Browser
  ├── Server Components → read via Mongoose models on the server (lib/mongodb.ts + lib/queries.ts)
  └── Client Components → interactivity (filters, lightbox, carousel, modals, framer-motion)
Next Route Handlers (app/api/*) → writes (inquiries, optional admin CRUD) via the same Mongoose connection
MongoDB Atlas (projects / categories / inquiries / siteSettings) + existing Supabase Storage bucket (images, unchanged)
Deploy: Vercel (DELETE vercel.json — Vercel auto-detects Next.js; the DB is Atlas, not a Vercel add-on)
```

Why MongoDB: the dataset is a flat list of 155 image records with a single category label, so there is no
join-heavy workload that would justify Postgres. Atlas gives a free M0 cluster, a hosted Data Explorer that
can stand in for an admin UI, and `imageUrl`-keyed upserts make the seed idempotent. Mongoose adds schema
validation (`enum` on `category`) and unique indexes without writing a migration tool.

Why the images stay on Supabase Storage: they are already public URLs
(`https://pvjwquzgfkspweijebwb.supabase.co/storage/v1/object/public/henryB-designs/...`) and MongoDB has no
object storage. **Only metadata changes database.** Migrating the bucket to S3/Cloudinary would rewrite all
155 URLs and is out of scope (§2.2).

⚠️ **Nothing talks to Atlas from the browser.** There is no anon key and no client-side MongoDB driver
call — Mongo credentials are DB credentials with read/write rights and cannot be RLS-limited, so every read
goes through Server Components / Route Handlers (Node runtime).

### 2.2 Alternatives (recorded so the decision is not re-litigated blindly)

| Option | Verdict |
|---|---|
| **MongoDB Atlas + Mongoose** ✅ **chosen** | Free M0 tier is plenty for 155 docs; schema lives in code (`lib/models/*`) with an `enum` guard on `category`; unique index on `imageUrl` powers the idempotent seed; Data Explorer replaces a table editor for edits. No migrations to write or keep in sync. |
| Supabase Postgres + RLS (previous draft) | Also viable and keeps DB + storage under one dashboard, but RLS only matters if the browser queries the DB directly — with a server-only data layer it buys nothing, and it needs SQL migrations. Rejected: extra moving part for this data shape. |
| Prisma/Drizzle + Neon Postgres | Viable; needs a pooled connection string on serverless and a migration folder. Same objection as above — relational modelling is not earning its keep here. |
| Turso/libSQL | Cheap, SQLite-flavoured; no shared ecosystem with anything else in this stack. |
| Headless CMS (Payload/Sanity) | Most admin UI out of the box, but the heaviest lift for 155 photos and it would still need the image bucket. |
| Moving images to S3 / Cloudinary / GridFS | Only if Supabase Storage becomes a problem. Out of scope: it rewrites 155 stored URLs and is orthogonal to the DB choice. GridFS in particular is the wrong tool for public, cacheable JPEGs. |

### 2.3 Pending decisions (confirm before Phase 2)

1. **Backend stack** — **decided: MongoDB Atlas (Mongoose) + Route Handlers**. Images stay on the existing
   Supabase Storage bucket; no Supabase JS client is needed at all (the URLs are plain strings).
2. **Write-access scope** — does anyone need to add/edit projects from a UI?
   - *No* → seed once, read-only API, edit records in the Atlas **Data Explorer** (saves ~3 h).
   - *Yes* → `/admin` CRUD + Auth.js (credentials provider) + `proxy.ts` route guard.
3. **Contact form** — real form writing to `inquiries`, or keep phone/email/WhatsApp links only?
4. **Copy** — project descriptions/alt text are empty. Author them during the port, or later?

---

## 3. Prerequisites

- Node **≥ 20.9** (we have 22.16 ✅), npm 10.x
- A **MongoDB Atlas** account + free **M0** cluster (the 155 docs are well under the 512 MB tier); the images
  keep being served from the existing `henryB-designs` Supabase Storage bucket — no Supabase project setup needed
- MongoDB shell (`mongosh`, optional but used by the manual checks) and a DB user scoped to the app database
- Vercel account (already used)
- **Before starting:** create branch `feat/nextjs-migration`, tag the last good Vite commit
  (`git tag pre-nextjs 9081675`), and keep the current deployment live until parity is verified.

### 3.1 Environment variables (`.env.local`, never committed)

```
MONGODB_URI=mongodb+srv://<db-user>:<password>@<cluster>.mongodb.net/henryb?retryWrites=true&w=majority
MONGODB_DB=henryb                                   # optional; defaults to the db name in the URI path
```

⚠️ `MONGODB_URI` is **server-only**. Never prefix it `NEXT_PUBLIC_` and never import `mongoose` (or
`lib/mongodb.ts`) into a `"use client"` component — that would ship DB credentials in the browser bundle and
Mongo has **no RLS** to fall back on. Only Server Components, `app/api/*` route handlers and `scripts/*` may
touch it; `proxy.ts`/middleware must stay DB-free (it can run on the Edge runtime, where Mongoose can't).

There is no Supabase key here on purpose: the image URLs are public strings written into the DB, so the
Supabase SDK is not a dependency of this app at all.

Atlas setup steps (Phase 2): create the cluster → **Database Access** → add a user with
`readWrite` on `henryb` only (not `atlasAdmin`) → **Network Access** → allow Vercel. Vercel has no fixed
egress IPs on Hobby/Pro, so the practical choice is `0.0.0.0/0` (the URI password is the only gate — keep it
long and random) or Vercel Secure Compute + a fixed-IP allow-list on paid plans.

### 3.2 Scaffolding (do NOT run inside the existing root — create-next-app refuses dirty dirs)

```bash
mkdir ../henryb-next && cd ../henryb-next
npx create-next-app@latest . --yes          # TS, ESLint, App Router, Tailwind, Turbopack
# then move app/, components/, lib/, postcss.config.mjs, next.config.ts, tsconfig.json,
# next-env.d.ts back into this repo and delete the Vite leftovers listed in §4
npm i mongoose                               # single dep: driver + schema layer
npm i -D tsx                                 # for scripts/seed.ts
```

Tailwind v4 in Next is wired via **PostCSS**, not a Vite plugin:

```js
// postcss.config.mjs
const config = { plugins: { "@tailwindcss/postcss": {} } };
export default config;
```

`app/globals.css` starts with `@import "tailwindcss";` (keep the existing Google-Fonts imports and
`@layer utilities` color blocks from `src/index.css`). Recommended: move fonts to `next/font` instead
(no render-blocking request) and drop the unused `Stalinist One` import.

---

## 4. Target file tree

```
app/
├── layout.tsx                 ← index.html + App.jsx shell (Navbar, WhatsappButton, Footer, metadata)
├── globals.css                ← src/index.css (+ Loader.css / WhatsappButton.css merged)
├── page.tsx                   ← "/"  : CarouselBar, Projects, Services, About, CAC, Contact
├── loading.tsx                ← optional skeleton (replaces the artificial 3s Loader)
├── projects/page.tsx          ← "/projects"  (AllProjects)
├── contact/page.tsx           ← fixes the dead /contact link in Navbar
├── admin/                     ← ONLY if write-access scope = yes
│   ├── layout.tsx  (auth guard via proxy.ts)
│   └── projects/page.tsx + form components
└── api/
    ├── projects/route.ts             ← GET list (public), POST create (protected)
    ├── projects/[id]/route.ts        ← PATCH / DELETE (protected)
    └── inquiries/route.ts            ← POST from contact form (public, rate-limited)
components/                     ← existing components, ported per §8
lib/
├── mongodb.ts                  ← cached mongoose.connect() helper (globalThis pattern, §10)
├── models/
│   ├── Category.ts             ← slug/label/sortOrder, `slug` unique
│   ├── Project.ts              ← legacyId, slug, title, description, category, imageUrl, flags
│   ├── Inquiry.ts              ← name/email/phone/message/status
│   └── SiteSetting.ts          ← key + Mixed value ('contact', 'hero', 'cac')
├── queries.ts                  ← getCategories / getProjects / getFeaturedProjects / getProjectBySlug (.lean())
└── types.ts                    ← serializable Project/Category prop types
data/projects.seed.json         ← generated from src/data/projectsData.jsx (§7.1)
scripts/seed.ts                 ← idempotent seeder (§7.2) — also builds indexes
scripts/verify-seed.ts          ← asserts the counts in §1.3
proxy.ts                        ← route guard for /admin (Next 16 renamed middleware.ts → proxy.ts)
```

**Delete after porting:** `index.html`, `src/main.jsx`, `src/App.jsx`, `vite.config.js`,
`vercel.json`, `src/*.css` (after merging), `src/data/projectsData.jsx` (keep until seed verified),
old `eslint.config.js` (replace with `eslint-config-next` flat config).
Keep `public/logos.png`; move `src/assets/*.png` → `public/` and reference them as `/logo.png`.

---

## 5. Execution checklist (in order)

### Phase 0 — Safety net (15 min)
- [ ] `git checkout -b feat/nextjs-migration`
- [ ] `git tag pre-nextjs` (current Vite build stays deployable)
- [ ] Confirm the live site URL is noted for visual comparison

### Phase 1 — Port to Next.js (3–5 h)
- [ ] Scaffold Next 16 + Tailwind v4 per §3.2
- [ ] Move `src/components/*.jsx` → `components/*.jsx`; move `src/assets/*.png` → `public/`
- [ ] Merge `src/index.css` + `Loader.css` + `WhatsappButton.css` → `app/globals.css`; remove the
      no-op `@tailwind utilities` directive (Tailwind v4 ignores it)
- [ ] `app/layout.tsx`: `<html lang="en" className="scroll-smooth">`, `<body>` children = Navbar +
      `{children}` + WhatsappButton + Footer; `metadata = { title: "HenryB Designs", icons: { icon: "/logos.png" } }`
- [ ] `app/page.tsx`: render CarouselBar → Projects → ServicesSection → AboutUs → CACSection → ContactSection
- [ ] `app/projects/page.tsx`: render AllProjects
- [ ] Add `"use client"` to: `Navbar`, `CarouselBar`, `AllProjects`, `CACSection`, `ServicesSection`
      (they use hooks/hover-motion/lightbox). Leave `Projects`, `AboutUs`, `ContactSection`, `Footer`,
      `WhatsappButton` as Server Components.
- [ ] Replace `react-router-dom` usage: `Link` → `next/link`; `useLocation` → `usePathname`;
      drop `BrowserRouter`/`Routes` entirely
- [ ] Extract the hash-scroll `useEffect` from `Navbar` into `components/HashScroll.tsx` and mount once
- [ ] `next.config.ts`: add `images.remotePatterns` for `pvjwquzgfkspweijebwb.supabase.co`
- [ ] Delete `index.html`, `src/main.jsx`, `src/App.jsx`, `vite.config.js`, `vercel.json`
- [ ] Remove `@material-tailwind/react`, `swiper`, `react-router-dom`, `@vitejs/plugin-react`,
      `@tailwindcss/vite`, `rolldown-vite` from `package.json`
- [ ] Replace `eslint.config.js` with `eslint-config-next`; scripts become
      `dev: next dev`, `build: next build`, `start: next start`, `lint: eslint .`

**Acceptance:** `npm run build` succeeds; `/` and `/projects` render identically to the Vite app;
no 404s from any nav link; anchors (`/#about-us`, `/#projects`, `/#services`, `/#contact`) scroll correctly.

### Phase 2 — Database (1–2 h)
- [ ] Create the Atlas **M0** cluster + a `readWrite`-on-`henryb` DB user (§3.1); allow Vercel in Network Access
- [ ] Add `MONGODB_URI` to `.env.local` **and** to Vercel project env vars
- [ ] Add `lib/mongodb.ts` + `lib/models/*.ts` (§6) — Mongoose creates the collections and indexes on first use
- [ ] No images to move: keep serving them from the existing `henryB-designs` Supabase Storage bucket

**Acceptance:** `mongosh "$MONGODB_URI"` connects from the local machine **and** from a Vercel preview deploy;
`db.projects.countDocuments()` = 0; after the first seed `db.projects.getIndexes()` lists the unique
`imageUrl`/`slug` indexes; `grep -r "mongoose" .next/static` finds **nothing** (no driver in the client bundle).

### Phase 3 — Seed (1–2 h)
- [ ] Generate `data/projects.seed.json` (§7.1)
- [ ] Write `scripts/seed.ts` (§7.2) and add `"db:seed": "tsx --env-file=.env.local scripts/seed.ts"` to scripts
- [ ] Run seed twice — the second run must change nothing (idempotency proof)
- [ ] Run `scripts/verify-seed.ts` and confirm the §1.3 per-category counts

**Acceptance:** in `mongosh`, `db.projects.countDocuments()` = **155**; per-category counts match §1.3 exactly;
`db.projects.countDocuments({ $or: [{ imageUrl: null }, { imageUrl: { $exists: false } }] })` = 0.

### Phase 4 — Swap the data layer + backend (4–6 h)
- [ ] `lib/mongodb.ts`, `lib/models/*.ts`, `lib/queries.ts` (`.lean()` everywhere), `lib/types.ts`
- [ ] `app/page.tsx` + `app/projects/page.tsx` fetch from Atlas (Server Components, `runtime = "nodejs"`)
      and pass **plain serialized** rows as props (`_id` → `id: String(_id)`)
- [ ] `Projects` renders the 4 featured (`find({ isFeatured: true }).sort({ sortOrder: 1 }).limit(4)`)
- [ ] `AllProjects` receives `initialProjects` + `categories` as props; keeps client-side filter/pagination;
      move filter state into URL search params (`?category=kitchen&page=2`) so state survives refresh
- [ ] `app/api/inquiries/route.ts` (POST) + contact form — only if decision §2.3.3 = yes
- [ ] `/admin` CRUD + Auth.js + `proxy.ts` guard — only if decision §2.3.2 = yes
- [ ] After any write, call `revalidatePath('/')` and `revalidatePath('/projects')`

**Acceptance:** site renders entirely from DB (temporarily empty the `projects` collection and confirm it degrades
gracefully with an empty-state, not a crash); filters/pagination still match the old behaviour.

### Phase 5 — Polish + deploy (2–3 h)
- [ ] `next/image` with explicit `sizes` (or keep `<img>` + `loading="lazy"` if Vercel image quota is a concern)
- [ ] Metadata: title/description/OG image; `app/sitemap.ts`; `app/robots.ts`
- [ ] Delete/soft-replace the 3-second `Loader` (see §9, item 1)
- [ ] Lighthouse on `/` and `/projects` (target LCP < 2.5 s)
- [ ] Push branch → Vercel **preview** deploy → compare against the live Vite site
- [ ] Merge → cutover → re-verify the production URL

---

## 6. Database schema — `lib/models/*.ts` (MongoDB, database `henryb`)

**No migrations.** Mongoose declares the schema in TypeScript and creates the collections/indexes on first
use; the seed script calls `Model.init()` first so unique indexes exist *before* the first upsert (§7.4).
Schema changes are code changes + `syncIndexes()`.

### 6.1 Collections (4)

```ts
// lib/models/Category.ts
import { Schema, model, models } from "mongoose";

const CategorySchema = new Schema({
  slug:      { type: String, required: true, unique: true, trim: true }, // 'sitting-room'
  label:     { type: String, required: true, trim: true },               // 'Sitting Room'
  sortOrder: { type: Number, default: 0 },
}, { timestamps: true, collection: "categories" });

export default models.Category ?? model("Category", CategorySchema);
```

```ts
// lib/models/Project.ts
import { Schema, model, models } from "mongoose";

export const CATEGORY_SLUGS = [
  "sitting-room", "kitchen", "bedroom", "exterior", "wall-design", "walldrope",
  "boutique-design", "dinning", "door-design", "ongoing", "office",
] as const;

const ProjectSchema = new Schema({
  legacyId:    Number,                              // original array id — NOT unique (76, 88, 103, 126, 129)
  slug:        { type: String, required: true, unique: true, trim: true },
  title:       { type: String, required: true, trim: true },
  description: { type: String, default: "" },       // empty in all 155 source records
  altText:     { type: String, default: "" },
  category: {                                       // denormalised slug — no $lookup needed for filtering
    type: String, required: true, enum: CATEGORY_SLUGS, // covered by the compound index below
  },
  imageUrl:    { type: String, required: true, unique: true, trim: true }, // natural upsert key (155/155 unique)
  width:       Number,
  height:      Number,
  isFeatured:  { type: Boolean, default: false },
  isPublished: { type: Boolean, default: true },
  sortOrder:   { type: Number, default: 0 },
}, { timestamps: true, collection: "projects" });

// /projects listing: filter by category, paginate in sortOrder
ProjectSchema.index({ category: 1, sortOrder: 1 }, { partialFilterExpression: { isPublished: true } });
// homepage: the 4 featured, in order
ProjectSchema.index({ isFeatured: 1, sortOrder: 1 },
  { partialFilterExpression: { isPublished: true, isFeatured: true } });

export default models.Project ?? model("Project", ProjectSchema);
```

```ts
// lib/models/Inquiry.ts
import { Schema, model, models } from "mongoose";

const InquirySchema = new Schema({
  name:    { type: String, required: true, trim: true },
  email:   { type: String, required: true, trim: true, lowercase: true },
  phone:   { type: String, default: "" },
  message: { type: String, required: true },
  source:  { type: String, default: "contact-form" },
  status:  { type: String, enum: ["new", "read", "replied", "archived"], default: "new", index: true },
}, { timestamps: true, collection: "inquiries" });

export default models.Inquiry ?? model("Inquiry", InquirySchema);
```

```ts
// lib/models/SiteSetting.ts
import { Schema, model, models } from "mongoose";

const SiteSettingSchema = new Schema({
  key:   { type: String, required: true, unique: true }, // 'contact' | 'hero' | 'cac'
  value: { type: Schema.Types.Mixed, required: true },   // free-form JSON (phones, hero URLs, cert URL)
}, { timestamps: true, collection: "siteSettings" });

export default models.SiteSetting ?? model("SiteSetting", SiteSettingSchema);
```

**Source → document field map** (the only renames; everything else keeps its meaning):

| `projectsData.jsx` | document field | notes |
|---|---|---|
| `id` | `legacyId` | duplicates allowed, not indexed, informational only |
| `title` | `title` | |
| `description` | `description` | always `""` in the source |
| `image` | `imageUrl` | unique → the idempotent upsert key |
| `category` | `category` | slug string, `enum`-validated (no `categoryId`/`$lookup`) |

`timestamps: true` replaces the Postgres `touch_updated_at()` trigger — `createdAt`/`updatedAt` are maintained
by Mongoose on every `save`/`findOneAndUpdate`.

Naming reminder: the UI uses **`dinning`** (sic, double-n). Keep the slug as-is so the existing
filter buttons and seeded categories agree; only fix it if you also change the component.

### 6.2 Access control (MongoDB has no RLS — this replaces §6.2 of the old Postgres draft)

There is no `create policy` equivalent: a Mongo connection can read **and** write everything the DB user can
reach. The security model therefore moves entirely to the Next.js server boundary:

| Concern | How it is handled |
|---|---|
| Public read | Server Components / Route Handlers query the models and return only documents with `isPublished: true` |
| Writes | Only `app/api/*` (and `scripts/*`) ever call `create/updateOne/deleteOne`; the browser has no driver |
| Credentials | `MONGODB_URI` is a server-only env var; a leak means full DB access, so it never reaches the client bundle |
| Least privilege | Atlas DB user gets `readWrite` on the **`henryb` database only** — never `atlasAdmin`/`root` |
| Network | Atlas Network Access list: Vercel egress (or `0.0.0.0/0` + a long random password on the free tier) |
| Admin UI | `/admin` sits behind Auth.js + the `proxy.ts` guard; API mutations check the session first |
| Abuse | `POST /api/inquiries` is rate-limited (Upstash Ratelimit or a simple per-IP throttle) and validated by the Mongoose schema |

```ts
// lib/mongodb.ts — the only place that reads the credential
import mongoose from "mongoose";

const MONGODB_URI = process.env.MONGODB_URI;
if (!MONGODB_URI) throw new Error("MONGODB_URI is not set");

// cache the promise on globalThis so hot reload / serverless reuse never opens a second connection
const cached = (global as any).mongoose ?? ((global as any).mongoose = { conn: null, promise: null });

export async function dbConnect() {
  if (cached.conn) return cached.conn;
  cached.promise ??= mongoose.connect(MONGODB_URI!, {
    dbName: process.env.MONGODB_DB ?? "henryb",
    bufferCommands: false,          // fail fast instead of queueing forever on a cold/broken connection
    serverSelectionTimeoutMS: 5000,
  });
  cached.conn = await cached.promise;
  return cached.conn;
}
```

Every `lib/queries.ts` function starts with `await dbConnect()`; every exported result is `.lean()`-ed and
mapped to plain objects so nothing crosses the Server → Client boundary as a Mongoose document.

**If a browser-side client is ever required**, do not expose the URI — add an API layer (or Atlas App
Services Data API + rules). Nothing in this plan needs it.

### 6.3 Seed categories (11 documents)

```
sitting-room, kitchen, bedroom, exterior, wall-design, walldrope,
boutique-design, dinning, door-design, ongoing, office
```
Labels: title-case the slug (`wall-design` → `Wall Design`, `walldrope` → `Wall Drope`).

The `categories` collection exists only for labels + ordering in the UI; each project stores its category
**slug** directly, so no population/`$lookup` is needed to filter the gallery. The `enum` on
`Project.category` is the single source of truth for valid slugs — keep it in sync if a category is added.

---

## 7. Seed pipeline

### 7.1 Extract the array into JSON (`scripts/extract-seed.mjs`)

`projectsData.jsx` contains **no JSX** — only a plain array with `export default` — but Node refuses the
`.jsx` extension, so copy it to `.mjs`, import it, filter, and write JSON:

```js
// scripts/extract-seed.mjs
import fs from "node:fs";
const tmp = new URL("../node_modules/.tmp-projects.mjs", import.meta.url);
fs.copyFileSync(new URL("../src/data/projectsData.jsx", import.meta.url), tmp);
const { default: projects } = await import(tmp.href);

const clean = projects.filter((p) => p?.image?.includes("supabase.co")); // drops the commented unsplash record
fs.mkdirSync(new URL("../data", import.meta.url), { recursive: true });
fs.writeFileSync(new URL("../data/projects.seed.json", import.meta.url), JSON.stringify(clean, null, 2));
console.log(`wrote ${clean.length} records`); // MUST print 155
```

Run: `node scripts/extract-seed.mjs` → expect **`wrote 155 records`**.

### 7.2 `scripts/seed.ts` (idempotent — safe to re-run)

```ts
import fs from "node:fs";
import mongoose from "mongoose";
import { dbConnect } from "../lib/mongodb";
import Category from "../lib/models/Category";
import Project, { CATEGORY_SLUGS } from "../lib/models/Project";

const label = (s: string) => s.split("-").map((w) => w[0].toUpperCase() + w.slice(1)).join(" ");

const CATEGORIES = CATEGORY_SLUGS.map((slug, sortOrder) => ({ slug, label: label(slug), sortOrder }));

const raw = JSON.parse(fs.readFileSync("data/projects.seed.json", "utf8"));

async function main() {
  await dbConnect();

  // ⚠️ unique indexes must exist BEFORE the first upsert, or duplicate imageUrl/slug values slip through
  await Category.init();
  await Project.init();

  await Category.bulkWrite(
    CATEGORIES.map((c) => ({
      updateOne: { filter: { slug: c.slug }, update: { $set: c }, upsert: true },
    }))
  );

  // fail loudly instead of writing an unknown category (the enum would throw anyway — this names the culprit)
  const unknown = [...new Set(raw.filter((p: any) => !CATEGORY_SLUGS.includes(p.category)).map((p: any) => p.category))];
  if (unknown.length) throw new Error(`unknown categories: ${unknown.join(", ")}`);

  const seen = new Set<string>();
  const ops = raw.map((p: any, i: number) => {
    const stem = p.image.split("/").pop()!.replace(/\.\w+$/, "").toLowerCase();
    let slug = `${p.category}-${stem}`;
    while (seen.has(slug)) slug += "-x";            // keep slug unique across folders
    seen.add(slug);
    return {
      updateOne: {
        filter: { imageUrl: p.image },              // stable identity → idempotent re-runs
        update: {
          $set: {
            legacyId: p.id,                         // duplicates exist — informational only
            slug,
            title: p.title,
            description: p.description ?? "",
            category: p.category,                   // slug, validated by the schema enum
            imageUrl: p.image,
            isFeatured: i < 4,                      // mirrors today's projects.slice(0, 4)
            sortOrder: i,
            isPublished: true,
          },
        },
        upsert: true,
      },
    };
  });

  const res = await Project.bulkWrite(ops, { ordered: false });
  console.log(
    `seeded ${raw.length}: upserted ${res.upsertedCount}, matched ${res.matchedCount}, ` +
    `modified ${res.modifiedCount}, collection now holds ${await Project.countDocuments()}`
  );
}

main()
  .catch((e) => { console.error(e); process.exitCode = 1; })
  .finally(() => mongoose.disconnect());
```

A healthy first run prints `upserted 155`; a second run must print **`upserted 0 … modified 0`** — that is the
idempotency proof (`$set` with identical values is a no-op in MongoDB, so `modifiedCount` stays 0).

Add to `package.json`:
```json
"db:extract": "node scripts/extract-seed.mjs",
"db:seed": "tsx --env-file=.env.local scripts/seed.ts",
"db:verify": "tsx --env-file=.env.local scripts/verify-seed.ts"
```

### 7.3 `scripts/verify-seed.ts` (acceptance gate)

One `$group` aggregation — **any mismatch means the seed is wrong**:

```ts
import mongoose from "mongoose";
import { dbConnect } from "../lib/mongodb";
import Project from "../lib/models/Project";

const EXPECTED: Record<string, number> = {
  "sitting-room": 51, bedroom: 30, "wall-design": 15, kitchen: 15, exterior: 12,
  walldrope: 9, "boutique-design": 7, dinning: 6, "door-design": 5, ongoing: 3, office: 2,
}; // total 155

async function main() {
  await dbConnect();

  const rows = await Project.aggregate<{ _id: string; n: number }>([
    { $match: { isPublished: true } },
    { $group: { _id: "$category", n: { $sum: 1 } } },
  ]);
  const actual: Record<string, number> = Object.fromEntries(rows.map((r) => [r._id, r.n]));

  const problems = [
    ...Object.entries(EXPECTED)
      .filter(([slug, n]) => actual[slug] !== n)
      .map(([slug, n]) => `${slug}: expected ${n}, got ${actual[slug] ?? 0}`),
    ...Object.keys(actual)
      .filter((slug) => !(slug in EXPECTED))
      .map((slug) => `unexpected category ${slug}`),
  ];

  const [total, featured, missingImage] = await Promise.all([
    Project.countDocuments(),
    Project.countDocuments({ isFeatured: true }),
    Project.countDocuments({
      $or: [{ imageUrl: null }, { imageUrl: "" }, { imageUrl: { $exists: false } }],
    }),
  ]);

  if (total !== 155) problems.push(`total: expected 155, got ${total}`);
  if (featured !== 4) problems.push(`featured: expected 4, got ${featured}`);
  if (missingImage !== 0) problems.push(`${missingImage} documents without imageUrl`);

  if (problems.length) {
    console.error("SEED VERIFICATION FAILED\n" + problems.join("\n"));
    process.exitCode = 1;
  } else {
    console.log("seed OK — 155 documents, 4 featured, per-category counts match §1.3");
  }
}

main()
  .catch((e) => { console.error(e); process.exitCode = 1; })
  .finally(() => mongoose.disconnect());
```

### 7.4 Seed gotchas (already handled above — do not "simplify" them away)

- ❌ Never reuse the source `id` as `_id`/`legacyId` unique key → duplicates `76`, `88`, `103`, `126`, `129`.
  Let MongoDB generate the `ObjectId`; keep `legacyId` as an unindexed informational number.
- ❌ Never derive `category` from the storage folder → 7 `boutique-design` documents live in `/bedroom/` and `/walldrope/`.
- ✅ Upsert on `imageUrl`, not on `slug` — slugs are generated, URLs are the stable identity (155/155 unique).
- ✅ **`await Project.init()` / `Category.init()` before the first `bulkWrite`** — upserting before the unique
  indexes exist silently creates duplicates, and a unique index cannot be built over existing dupes without
  cleanup. This is the #1 way this seed goes wrong.
- ✅ After seeding, `isFeatured` must be exactly 4 documents so the homepage matches today's `projects.slice(0, 4)`.
- ✅ Keep the misspelled `dinning` value in **both** the schema `enum` and the UI filter list, in the same commit.
- ✅ `autoIndex` is convenient in dev but should stay off in production — indexes are created by the seed /
  Phase 2, and `Project.syncIndexes()` is the explicit way to apply an index change later.

---

## 8. Component-by-component port notes

| File | Becomes | Notes |
|---|---|---|
| `App.jsx` | `app/layout.tsx` + `app/page.tsx` + `app/projects/page.tsx` | Drop `BrowserRouter`/`Routes`/`Loader` gate. Global chrome (Navbar, WhatsappButton, Footer) goes in `layout.tsx` so it isn't remounted on navigation. |
| `main.jsx` | (deleted) | Next handles root rendering; `reactStrictMode` is on by default in dev. |
| `Navbar.jsx` | `components/Navbar.tsx` **client** | `Link` → `next/link`; `useLocation` → `usePathname`; `` <a href="/"> `` logo → `<Link href="/">` (full page reload otherwise); move the hash-scroll `useEffect` into a `HashScroll` client component (or keep it here). `to="/contact"` currently 404s — point it to `/#contact` or add `app/contact/page.tsx`. |
| `CarouselBar.jsx` | **client** | No logic change. 4 hero URLs → `siteSettings` doc `{ key: "hero" }` later. Autoplay has no pause/`prefers-reduced-motion` handling; arrows have no `aria-label`. |
| `Projects.jsx` | **server**, `props: { projects }` | Today it imports the array and slices 4 → switch to `getFeaturedProjects()` passed from `page.tsx`. Wrap images in `next/image` (`sizes` matters: 2-col grid). |
| `AllProjects.jsx` | **client**, `props: { initialProjects, categories }` | Hardcoded `categories` array → comes from DB (`all` prepended in UI). `filter(cat.replace("-", " "))` only replaces the **first** hyphen (`boutique-design` → `BOUTIQUE DESIGN`, fine). Keep pagination at 10/page (155 items ⇒ 16 pages). Move `activeCategory`/`currentPage` into URL search params. Lightbox needs `"use client"` (it already requires the browser). |
| `ServicesSection.jsx` | **client** | Only because of `framer-motion` (`whileInView`). If you later want it server-rendered, swap to a CSS `animate-in` utility. |
| `CACSection.jsx` | **client** | `useState` modal. Improve while you're there: `role="dialog"`, Escape-to-close, focus trap. Certificate URL → `siteSettings` doc `{ key: "cac" }`. |
| `AboutUs.jsx` | **server** | Heading mixes `font-serif`/`font-bold` while other sections use `font-heading` — unify. Founder photo → `siteSettings` doc. |
| `ContactSection.jsx` | **server** (or server + `<ContactForm/>` client) | If decision §2.3.3 = yes, extract the form into a client component POSTing to `/api/inquiries`. |
| `Footer.jsx` | **server** | Social `href`s point at `instagram.com` / `facebook.com` roots — replace with real profiles. |
| `Loader.jsx` + `Loader.css` | (deleted) | See §9.1. |
| `WhatsappButton.jsx` + `.css` | **server** (pure link) | Move its class rules into `globals.css`. Number is duplicated in `ContactSection` — move to the `siteSettings` doc `{ key: "contact" }`. |
| `assets/assets.jsx` | (deleted) | Move the 3 PNGs to `public/` and reference `/logo.png`, `/logos.png`, `/logo-white.png`. |
| `data/projectsData.jsx` | `data/projects.seed.json` + DB | Keep the source file in git until §7.3 passes, then delete. |

---

## 9. Known bugs found during the audit — fix while migrating

1. **Artificial 3-second loader** (`App.jsx`): `setTimeout(..., 3000)` plus a second 3 s timer inside
   `Loader.jsx` — the site can take up to 6 s before any content paints. Terrible LCP/SEO. Remove it;
   if a splash is desired, use `app/loading.tsx` (streams instantly) instead.
2. **Dead `/contact` route**: `Navbar` (non-home branch) links to `/contact`, which has no route → 404 today.
3. **Duplicate React keys**: `AllProjects` renders `key={project.id}` while source ids repeat
   (`76`, `88`, `103`, `126`, `129`) → React warnings and a wrong lightbox index, because
   `findIndex(p => p.id === project.id)` returns the first match. ObjectIds (unique per document) fix this automatically.
4. **Full page reloads**: `<a href="/">` in `Navbar` bypasses the SPA router.
5. **Invisible hover in `Footer`**: `hover:text-secondary` on a `bg-secondary` bar.
6. **Placeholder social links** (`instagram.com`, `facebook.com` home pages).
7. **Empty project descriptions**: `<p>{project.description}</p>` renders empty paragraphs on every card.
8. **Accessibility**: carousel arrows/slide dots have no labels; modal has no dialog semantics;
   `<img>`s use the same generic title as `alt`.

---

## 10. Next.js-specific gotchas (these bite people)

- **DELETE `vercel.json`.** Its catch-all rewrite to `/` will 404 every real route on Vercel.
- **`params`/`searchParams` are Promises** in Next 15/16:
  ```ts
  export default async function Page({ searchParams }: { searchParams: Promise<{ category?: string }> }) {
    const { category } = await searchParams;
  }
  // and in route handlers: { params }: { params: Promise<{ id: string }> }
  ```
- **Server Components are statically rendered at build time.** Mongoose calls in `app/page.tsx` are also
  frozen at build (there is no `fetch` cache to save you), so add `export const revalidate = 60` to the two
  public pages and call `revalidatePath()` after writes. Without this, projects added later never appear
  until a redeploy.
- **`cookies()`/`headers()` are async** (Next 15+) — `const c = await cookies()`.
- **Mongoose cannot run on the Edge runtime** (it needs Node's `net`/socket API). Mark querying pages
  `export const runtime = "nodejs"` and never import `lib/mongodb.ts` from `proxy.ts`/middleware.
- **`"use client"` boundary**: props crossing it must be serializable. Pass `.lean()` results mapped to plain
  objects (`{ id: String(doc._id), ... }`) — never a Mongoose `Document`, an `ObjectId`, a `Date`, or the
  `mongoose` module itself. `JSON.parse(JSON.stringify(docs))` works but is the slow way.
- **Connection reuse on serverless**: one connection per lambda, cached on `globalThis` (§6.2). Connecting per
  request exhausts Atlas connections — on M0 that shows up as "too many open connections" under any traffic.
- **`mongoose` and `mongodb` are already in Next 16's default `serverExternalPackages` list** → no config
  needed; do not add the old `experimental.serverComponentsExternalPackages` key (renamed in Next 15).
- **`next/image` + remote host** requires `images.remotePatterns` for `pvjwquzgfkspweijebwb.supabase.co`
  (images stay in Supabase Storage even though the DB is Mongo); 155 large JPEGs can burn Vercel's
  image-optimization quota, so consider `unoptimized` or plain `<img loading="lazy">` for the gallery.
- **`middleware.ts` is deprecated in Next 16** → name the file `proxy.ts` and export `proxy`.
- **`next build` no longer lints** (Next 16) → keep `eslint .` as a separate script/CI step.
- **Tailwind v4 + Next** = PostCSS plugin (`@tailwindcss/postcss`), not the Vite plugin. Do not carry
  over `@tailwindcss/vite` or `@tailwind utilities` (`@tailwind utilities` is a v3 directive, ignored in v4).

---

## 11. Definition of done

### 11.1 Automated checks

```bash
npm run db:verify      # per-category counts match §1.3, total 155, 4 featured
npm run lint           # eslint .  (Next 16 no longer lints during build)
npm run build          # must complete with zero type/Turbopack errors
npm start              # smoke-test the production build locally
```

Manual database check (Atlas **Data Explorer**, or `mongosh "$MONGODB_URI"`):

```js
db.projects.aggregate([
  { $match: { isPublished: true } },
  { $group: { _id: "$category", n: { $sum: 1 } } },
  { $sort: { n: -1 } },
])   // must equal §1.3 exactly, total 155
```

`npm run db:verify` (§7.3) asserts the same numbers automatically, so this is only the eyeball check.

### 11.2 Manual acceptance checklist

- [ ] `/` renders: carousel, **4 featured from DB**, services, about, CAC modal, contact
- [ ] `/projects` shows all 155; every filter button count matches §1.3; pagination = 16 pages
- [ ] Clicking any image opens the lightbox **on the correct slide**, on page 1 *and* page 2+ *and* under a filter
- [ ] Navbar anchors (`/#about-us`, `/#projects`, `/#services`, `/#contact`) scroll from both pages
- [ ] No console errors or duplicate-key warnings
- [ ] Every nav link resolves (no 404s, including `/contact`)
- [ ] Lightbox/modal/carousel work with keyboard only
- [ ] Lighthouse mobile: LCP < 2.5 s, Performance & SEO ≥ 90
- [ ] `git ls-files | grep -E "vite.config|vercel.json|main.jsx|App.jsx"` returns nothing
- [ ] `package.json` no longer lists `@material-tailwind/react`, `swiper`, `react-router-dom`
- [ ] README documents: install, `.env.local` keys, `db:extract` → `db:seed` → `db:verify`, deploy
- [ ] Vercel **preview** deploy visually matches the old site; production cutover verified

---

## 12. Rollback, references, doc history

### 12.1 Rollback

1. Code: the migration lives on `feat/nextjs-migration`; `main` (tag `pre-nextjs`) remains the Vite app.
2. Deploy: in Vercel, "Redeploy" the previous production deployment / promote `main`.
3. Data: the DB is additive — the Vite app never reads it, so a rollback cannot break the live site.
   The Atlas **M0** cluster is free to delete, and re-running `npm run db:seed` rebuilds it from
   `data/projects.seed.json` (which is committed), so there is nothing to back up beyond the inquiries.

### 12.2 References verified while writing this plan

- Next.js **16.5.1** is current stable (Dec 2026); minimum **Node 20.9**; ships React 19.
- **Mongoose 9.13.x** is current stable (Dec 2026) and supports MongoDB server 6.x / 7.x / 8.x.
  Mongoose 9 breaking changes to be aware of: pre-hooks no longer take a `next()` callback, `FilterQuery` is
  renamed `QueryFilter`, and `new: true` → `returnDocument: "after"` — none of them affect the code in this plan.
- Mongoose does **not** support the Next.js Edge runtime; use the Node runtime for anything that queries.
- Mongoose's official Next.js guide recommends `.lean()` + the `globalThis` connection cache used in §6.2
  (<https://mongoosejs.com/docs/nextjs.html>). `mongoose`/`mongodb` are already opted out of the server
  bundle via Next's default `serverExternalPackages` list.
- `middleware.ts` → **`proxy.ts`** rename landed in Next 16 (v16.0.0), `proxy` default/named export.
- `next build` no longer runs ESLint in Next 16 — run `eslint .` yourself.
- Tailwind CSS **v4** + Next: `@tailwindcss/postcss` in `postcss.config.mjs`, `@import "tailwindcss";`.
- `params` / `searchParams` / `cookies()` / `headers()` are async (Next 15+).

### 12.3 Change log for this document

| Date | Change |
|---|---|
| 2026-12-14 | Initial audit + plan written. No source files modified. Open decisions: §2.3 (stack, admin scope, contact form, copy). |
| 2026-12-14 | **DB decision changed: Supabase Postgres → MongoDB Atlas + Mongoose.** Rewrote §2.1–§2.3, §3 (env vars `MONGODB_URI`), §4 (lib/models, no migrations), §5 Phase 2–4, §6 (collections + access control instead of RLS), §7 (Mongoose seed/verify), §10 (Edge/runtime/lean gotchas), §11 (mongosh check), §12.2. **Images are unchanged** — they stay in the existing Supabase Storage bucket and keep their public URLs. |
