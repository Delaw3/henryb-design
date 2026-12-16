import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import rawProjects from "../data/projectsData.js";

/**
 * Step 1 of the Phase 2 migration.
 *
 * Reads the original static array, keeps only real Supabase-hosted records
 * (the commented-out Unsplash entry is excluded), validates the shape, and
 * writes data/projects.seed.json for the seeder.
 */

const here = path.dirname(fileURLToPath(import.meta.url));
const outputFile = path.join(here, "..", "data", "projects.seed.json");
const EXPECTED_RECORDS = 155;

const isSupabaseImage = (value) =>
  typeof value === "string" &&
  value.startsWith("https://") &&
  value.includes(".supabase.co/storage/");

const records = rawProjects.filter(
  (project) =>
    isSupabaseImage(project?.image) &&
    typeof project?.title === "string" &&
    project.title.trim().length > 0 &&
    typeof project?.category === "string" &&
    project.category.trim().length > 0 &&
    Number.isInteger(project?.id)
);

if (records.length !== EXPECTED_RECORDS) {
  console.error(
    `Expected ${EXPECTED_RECORDS} valid records, found ${records.length}. Aborting without writing.`
  );
  process.exit(1);
}

const imageUrls = records.map((project) => project.image);
if (new Set(imageUrls).size !== imageUrls.length) {
  console.error("Duplicate image URLs found in the source data. Aborting.");
  process.exit(1);
}

const categories = new Set(records.map((project) => project.category));

fs.writeFileSync(outputFile, `${JSON.stringify(records, null, 2)}\n`, "utf8");

console.log(`Extracted ${records.length} project records.`);
console.log(`Categories present (${categories.size}): ${[...categories].sort().join(", ")}`);
console.log(`Seed file: ${path.relative(process.cwd(), outputFile)}`);
