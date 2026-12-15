# HenryB Designs — Website

The studio website for **HenryB Designs Ltd**, an interior architecture and home-finishing
business in Awka, Nigeria. Rebuilt on **Next.js 16 (App Router)** with a redesigned, editorial
interface.

## Stack

- Next.js 16 (App Router, JavaScript)
- React 19, Server Components by default
- Tailwind CSS v4 (via `@tailwindcss/postcss`)
- Framer Motion for reveals and the mobile drawer
- `yet-another-react-lightbox` for the portfolio lightbox
- Portfolio photography served from the existing Supabase Storage bucket

## Phase 1 scope

This repository is the **frontend migration** only. The portfolio still reads from a local data
source; there is no database, no API routes, no authentication and no admin panel yet.

Phase 2 will introduce MongoDB Atlas + Mongoose behind the same data-access layer
(`lib/projects.js`), so components will not change when the source becomes a database.

## Getting started

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # production build
npm start        # run the production build
npm run lint
```

Node 20.9 or newer is required.

## Project structure

```
app/
  layout.jsx            Global chrome, fonts, metadata
  page.jsx              Home: hero, featured work, services, studio, CAC, contact
  projects/page.jsx     Portfolio (155 records, 11 categories)
  contact/page.jsx      Contact details + enquiry form (composes an email)
  not-found.jsx  sitemap.js  robots.js
components/
  layout/               Navbar, Footer, WhatsApp shortcut
  home/                 Hero, StudioStrip, FeaturedProjects, Services, About, CAC, ContactCta
  projects/             ProjectsGallery, ProjectCard, Pagination
  shared/               ProjectMedia, CertificateModal
  contact/              ContactForm
  ui/                   Icons, Reveal
data/
  projectsData.js       The 155 portfolio records (moved verbatim from Vite)
  categories.js         The 11 categories, labels and counts
  siteSettings.js       Studio details, contact info, hero slides, services
lib/
  projects.js           Data-access layer — the only place that reads raw data
public/images/          Logos
```

## Data model

`lib/projects.js` normalises every record to a stable shape:

```js
{ id, key, slug, title, description, image, category, featured, position }
```

`key`/`slug` are derived from the image path, which is unique for all 155 records. This replaces
the duplicated legacy numeric IDs (76, 88, 103, 126) that previously caused React key warnings.

Components consume `getAllProjects()`, `getFeaturedProjects()`, `getProjectsByCategory()`,
`getProjectCategories()` and friends — never `data/projectsData.js` directly.

## Environment

`NEXT_PUBLIC_SITE_URL` optionally overrides the canonical site URL used for metadata,
`sitemap.xml` and `robots.txt` (defaults to the Vercel deployment URL).

## Deployment

Deploys to Vercel with no extra configuration. The Vite-era `vercel.json` has been removed;
Vercel detects Next.js automatically.
