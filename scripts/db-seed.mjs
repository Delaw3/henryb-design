import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import mongoose from "mongoose";
import { dbConnect } from "../lib/mongodb.js";
import Category from "../models/Category.js";
import Project from "../models/Project.js";
import { CATEGORY_DEFINITIONS } from "../data/categoryLabels.js";

/**
 * Idempotent seed for the henryb database.
 *
 * - connects and inspects existing collections before writing anything
 * - upserts the 11 categories by slug
 * - upserts projects by imageUrl, skipping documents that are already identical
 * - never deletes or rewrites records that are not part of the seed
 */

const here = path.dirname(fileURLToPath(import.meta.url));
const seedFile = path.join(here, "..", "data", "projects.seed.json");
const EXPECTED_RECORDS = 155;

const CONTENT_FIELDS = [
  "legacyId",
  "slug",
  "title",
  "description",
  "altText",
  "category",
  "isFeatured",
  "isPublished",
  "sortOrder",
];

function slugFromImage(image) {
  const pathPart = image.split("/Projects/")[1] ?? image;
  return pathPart
    .replace(/\.[a-z0-9]+$/i, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

const normalise = (value) => (value === undefined ? null : value);

async function main() {
  if (!fs.existsSync(seedFile)) {
    throw new Error("data/projects.seed.json is missing — run `npm run db:extract` first.");
  }

  const raw = JSON.parse(fs.readFileSync(seedFile, "utf8"));
  if (!Array.isArray(raw) || raw.length !== EXPECTED_RECORDS) {
    throw new Error(
      `Seed file must contain exactly ${EXPECTED_RECORDS} records (found ${raw?.length ?? 0}).`
    );
  }

  await dbConnect();
  const connection = mongoose.connection;
  const db = connection.db;

  console.log(`Connected to database: ${connection.name}`);
  const collections = (await db.listCollections().toArray())
    .map((collection) => collection.name)
    .sort();
  console.log(`Existing collections: ${collections.length ? collections.join(", ") : "(none)"}`);

  for (const name of collections) {
    console.log(`  ${name}: ${await db.collection(name).countDocuments()} documents`);
  }

  // Build (or update) the indexes declared on the models before writing.
  await Category.init();
  await Project.init();

  /* ---------------------------------------------------------- categories */
  const categoryRows = CATEGORY_DEFINITIONS.map((category, index) => ({
    slug: category.slug,
    label: category.label,
    sortOrder: index,
  }));

  const existingCategories = await Category.find({}).lean();
  const categoryBySlug = new Map(existingCategories.map((row) => [row.slug, row]));

  const categoryOps = [];
  for (const row of categoryRows) {
    const current = categoryBySlug.get(row.slug);
    if (!current) {
      categoryOps.push({
        updateOne: { filter: { slug: row.slug }, update: { $set: row }, upsert: true },
      });
    } else if (current.label !== row.label || current.sortOrder !== row.sortOrder) {
      categoryOps.push({
        updateOne: { filter: { slug: row.slug }, update: { $set: row } },
      });
    }
  }

  if (categoryOps.length > 0) {
    const result = await Category.bulkWrite(categoryOps, { ordered: false });
    console.log(
      `Categories: ${categoryRows.length} in seed · ${result.upsertedCount} inserted · ${result.modifiedCount} updated`
    );
  } else {
    console.log(`Categories: ${categoryRows.length} in seed · no changes`);
  }

  /* ------------------------------------------------------------ projects */
  const labelBySlug = new Map(CATEGORY_DEFINITIONS.map((c) => [c.slug, c.label]));
  const seenSlugs = new Set();

  const rows = raw.map((project, index) => {
    let slug = slugFromImage(project.image);
    while (seenSlugs.has(slug)) slug += "-x";
    seenSlugs.add(slug);

    const label = labelBySlug.get(project.category) ?? project.category;

    return {
      legacyId: project.id,
      slug,
      title: project.title,
      description: project.description ?? "",
      altText: `${project.title} — ${label} project by HenryB Designs`,
      category: project.category,
      imageUrl: project.image,
      isFeatured: index < 4,
      isPublished: true,
      sortOrder: index,
    };
  });

  const existingProjects = await Project.find(
    { imageUrl: { $in: rows.map((row) => row.imageUrl) } },
    CONTENT_FIELDS.reduce(
      (projection, field) => ({ ...projection, [field]: 1 }),
      { imageUrl: 1 }
    )
  ).lean();
  const existingByUrl = new Map(existingProjects.map((row) => [row.imageUrl, row]));

  let created = 0;
  let updated = 0;
  let unchanged = 0;
  const projectOps = [];

  for (const row of rows) {
    const current = existingByUrl.get(row.imageUrl);

    if (!current) {
      projectOps.push({
        updateOne: { filter: { imageUrl: row.imageUrl }, update: { $set: row }, upsert: true },
      });
      created += 1;
      continue;
    }

    const changed = CONTENT_FIELDS.some(
      (field) => normalise(current[field]) !== normalise(row[field])
    );

    if (changed) {
      projectOps.push({
        updateOne: { filter: { imageUrl: row.imageUrl }, update: { $set: row } },
      });
      updated += 1;
    } else {
      unchanged += 1;
    }
  }

  if (projectOps.length > 0) {
    await Project.bulkWrite(projectOps, { ordered: false });
  }

  console.log(
    `Projects: ${rows.length} in seed · ${created} new · ${updated} updated · ${unchanged} unchanged`
  );

  const [projectCount, categoryCount] = await Promise.all([
    Project.countDocuments(),
    Category.countDocuments(),
  ]);

  console.log(`Database now holds ${projectCount} projects and ${categoryCount} categories.`);

  if (projectCount !== EXPECTED_RECORDS) {
    console.warn(
      `Warning: the projects collection holds ${projectCount} documents — expected ${EXPECTED_RECORDS}. ` +
        "Existing records outside the seed were left untouched."
    );
  }
}

main()
  .catch((error) => {
    // Never print connection strings — only the message.
    console.error("Seeding failed:", error.message);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
