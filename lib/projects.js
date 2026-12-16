import { cache } from "react";
import { dbConnect } from "@/lib/mongodb";
import Project from "@/models/Project";

/**
 * Portfolio data access (Phase 2 — MongoDB).
 *
 * This module keeps the exact interface the Phase 1 UI already uses, so no
 * component needs to know where the records come from. MongoDB documents are
 * mapped to the existing plain-object shape:
 *
 * { id, key, slug, title, description, image, category, featured, position }
 *
 * `key` and `slug` are the same value (derived from the image path) and remain
 * the stable identifier used by deep links such as /projects?project=<key>.
 *
 * All functions are server-only and request-memoised with React `cache`, so
 * several components reading the same data in one render hit MongoDB once.
 */

const FEATURED_COUNT = 4;

const PROJECTION = {
  legacyId: 1,
  slug: 1,
  title: 1,
  description: 1,
  imageUrl: 1,
  category: 1,
  isFeatured: 1,
  sortOrder: 1,
};

function toProject(document) {
  return {
    id: document.legacyId ?? null,
    key: document.slug,
    slug: document.slug,
    title: document.title,
    description: document.description ?? "",
    image: document.imageUrl,
    category: document.category,
    featured: Boolean(document.isFeatured),
    position: document.sortOrder ?? 0,
  };
}

/** Every published project, in editorial order. */
export const getAllProjects = cache(async () => {
  await dbConnect();
  const documents = await Project.find({ isPublished: true }, PROJECTION)
    .sort({ sortOrder: 1 })
    .lean();

  return documents.map(toProject);
});

/** The homepage selection. */
export const getFeaturedProjects = cache(async (limit = FEATURED_COUNT) => {
  await dbConnect();
  const documents = await Project.find(
    { isPublished: true, isFeatured: true },
    PROJECTION
  )
    .sort({ sortOrder: 1 })
    .limit(limit)
    .lean();

  return documents.map(toProject);
});

/** Published projects for a single category slug. */
export const getProjectsByCategory = cache(async (category) => {
  if (!category || category === "all") return getAllProjects();

  await dbConnect();
  const documents = await Project.find(
    { isPublished: true, category },
    PROJECTION
  )
    .sort({ sortOrder: 1 })
    .lean();

  return documents.map(toProject);
});

/** Single published project by its slug. */
export const getProjectBySlug = cache(async (slug) => {
  if (!slug) return null;

  await dbConnect();
  const document = await Project.findOne(
    { slug, isPublished: true },
    PROJECTION
  ).lean();

  return document ? toProject(document) : null;
});

/** Phase 1 alias — `key` and `slug` are the same identifier. */
export const getProjectByKey = getProjectBySlug;

/** Published project count per category slug. */
export const getCategoryCounts = cache(async () => {
  await dbConnect();
  const rows = await Project.aggregate([
    { $match: { isPublished: true } },
    { $group: { _id: "$category", count: { $sum: 1 } } },
  ]);

  return Object.fromEntries(rows.map((row) => [row._id, row.count]));
});

export const getTotalProjectCount = cache(async () => {
  await dbConnect();
  return Project.countDocuments({ isPublished: true });
});

export { FEATURED_COUNT };
