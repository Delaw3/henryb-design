import rawProjects from "@/data/projectsData";

/**
 * Data access layer for the portfolio.
 *
 * Phase 1 keeps the 155 records local (they originate from the studio's
 * Supabase Storage library). Components must never import `projectsData`
 * directly — they go through the helpers below, so Phase 2 can swap the
 * implementation for MongoDB queries without touching the UI.
 *
 * Normalised record shape (mirrors the future `projects` collection):
 * {
 *   id:          legacy numeric id from the original array
 *   key:         stable unique identifier (derived from the image path)
 *   slug:        same as `key`, kept explicit for future URLs
 *   title:       project title
 *   description: project copy (currently empty in the source data)
 *   image:       public Supabase Storage URL
 *   category:    category slug
 *   featured:    boolean (first four records, matching the old homepage)
 *   position:    stable sort position from the source file
 * }
 */

const FEATURED_COUNT = 4;

/** Files are unique per project, so the path makes a stable identifier. */
function keyFromImage(image) {
  const path = image.split("/Projects/")[1] ?? image;
  return path
    .replace(/\.[a-z0-9]+$/i, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

const PROJECTS = Object.freeze(
  rawProjects.map((project, position) => {
    const key = keyFromImage(project.image);

    return Object.freeze({
      id: project.id,
      key,
      slug: key,
      title: project.title,
      description: project.description ?? "",
      image: project.image,
      category: project.category,
      featured: position < FEATURED_COUNT,
      position,
    });
  })
);

const BY_KEY = new Map(PROJECTS.map((project) => [project.key, project]));

const COUNTS_BY_CATEGORY = PROJECTS.reduce((counts, project) => {
  counts[project.category] = (counts[project.category] ?? 0) + 1;
  return counts;
}, {});

/** Every project, in source order. */
export function getAllProjects() {
  return PROJECTS;
}

/** The homepage selection — mirrors the original `projects.slice(0, 4)`. */
export function getFeaturedProjects(limit = FEATURED_COUNT) {
  return PROJECTS.filter((project) => project.featured).slice(0, limit);
}

/** Projects belonging to a single category slug. */
export function getProjectsByCategory(category) {
  if (!category || category === "all") return PROJECTS;
  return PROJECTS.filter((project) => project.category === category);
}

/** Single project lookup by its stable key. */
export function getProjectByKey(key) {
  return BY_KEY.get(key) ?? null;
}

/** Number of records per category slug, e.g. { "sitting-room": 51, ... }. */
export function getCategoryCounts() {
  return { ...COUNTS_BY_CATEGORY };
}

export function getTotalProjectCount() {
  return PROJECTS.length;
}

export { FEATURED_COUNT };
