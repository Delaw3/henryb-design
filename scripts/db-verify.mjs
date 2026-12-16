import mongoose from "mongoose";
import { dbConnect } from "../lib/mongodb.js";
import Category from "../models/Category.js";
import Project from "../models/Project.js";
import { CATEGORY_DEFINITIONS } from "../data/categoryLabels.js";

/**
 * Phase 2 acceptance gate. Fails (exit 1) on any mismatch so it can run in CI.
 */

const EXPECTED_TOTAL = 155;
const EXPECTED_FEATURED = 4;
const EXPECTED_COUNTS = {
  "sitting-room": 51,
  kitchen: 15,
  bedroom: 30,
  exterior: 12,
  ongoing: 3,
  dinning: 6,
  office: 2,
  walldrope: 9,
  "wall-design": 15,
  "door-design": 5,
  "boutique-design": 7,
};

const problems = [];
const check = (condition, label, detail = "") => {
  if (condition) {
    console.log(`PASS ${label}`);
  } else {
    problems.push(`${label}${detail ? ` (${detail})` : ""}`);
    console.log(`FAIL ${label}${detail ? ` — ${detail}` : ""}`);
  }
};

async function main() {
  await dbConnect();
  console.log(`Database: ${mongoose.connection.name}`);

  const total = await Project.countDocuments();
  check(total === EXPECTED_TOTAL, `${EXPECTED_TOTAL} project documents`, `found ${total}`);

  const published = await Project.countDocuments({ isPublished: true });
  check(published === EXPECTED_TOTAL, "all projects published", `found ${published}`);

  const featured = await Project.countDocuments({ isFeatured: true, isPublished: true });
  check(featured === EXPECTED_FEATURED, `${EXPECTED_FEATURED} featured projects`, `found ${featured}`);

  const categories = await Category.find({}).sort({ sortOrder: 1 }).lean();
  check(categories.length === 11, "11 categories", `found ${categories.length}`);

  const slugs = new Set(categories.map((category) => category.slug));
  check(
    CATEGORY_DEFINITIONS.every((definition) => slugs.has(definition.slug)),
    "every defined category is present",
    [...slugs].join(", ")
  );

  const grouped = await Project.aggregate([
    { $match: { isPublished: true } },
    { $group: { _id: "$category", count: { $sum: 1 } } },
  ]);
  const actualCounts = Object.fromEntries(grouped.map((row) => [row._id, row.count]));

  for (const [slug, expected] of Object.entries(EXPECTED_COUNTS)) {
    check(
      actualCounts[slug] === expected,
      `category "${slug}" has ${expected} projects`,
      `found ${actualCounts[slug] ?? 0}`
    );
  }

  const unexpectedCategories = Object.keys(actualCounts).filter(
    (slug) => !(slug in EXPECTED_COUNTS)
  );
  check(unexpectedCategories.length === 0, "no unexpected project categories", unexpectedCategories.join(", "));

  const missingImages = await Project.countDocuments({
    $or: [{ imageUrl: null }, { imageUrl: "" }, { imageUrl: { $exists: false } }],
  });
  check(missingImages === 0, "no missing image URLs", `${missingImages} missing`);

  const duplicateImages = await Project.aggregate([
    { $group: { _id: "$imageUrl", count: { $sum: 1 } } },
    { $match: { count: { $gt: 1 } } },
  ]);
  check(duplicateImages.length === 0, "no duplicate image URLs", `${duplicateImages.length} duplicated`);

  const duplicateSlugs = await Project.aggregate([
    { $group: { _id: "$slug", count: { $sum: 1 } } },
    { $match: { count: { $gt: 1 } } },
  ]);
  check(duplicateSlugs.length === 0, "no duplicate slugs", `${duplicateSlugs.length} duplicated`);

  const missingRequired = await Project.countDocuments({
    $or: [
      { title: { $in: [null, ""] } },
      { slug: { $in: [null, ""] } },
      { category: { $in: [null, ""] } },
      { imageUrl: { $in: [null, ""] } },
    ],
  });
  check(missingRequired === 0, "no missing required project fields", `${missingRequired} incomplete`);

  const indexes = await Project.collection.indexes();
  const hasUnique = (field) =>
    indexes.some((index) => index.unique && index.key && index.key[field] === 1);
  check(hasUnique("imageUrl"), "unique index on imageUrl");
  check(hasUnique("slug"), "unique index on slug");

  if (problems.length > 0) {
    console.error(`\nVerification failed with ${problems.length} problem(s).`);
    process.exitCode = 1;
  } else {
    console.log("\nVerification passed: the portfolio collection matches the audit.");
  }
}

main()
  .catch((error) => {
    console.error("Verification failed:", error.message);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
