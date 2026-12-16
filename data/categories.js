import { getCategoryCounts, getTotalProjectCount } from "@/lib/projects";
import {
  ALL_LABEL,
  CATEGORY_DEFINITIONS,
  getCategoryLabel,
} from "@/data/categoryLabels";

/**
 * Server-side category helpers: the fixed label list plus live counts from
 * MongoDB. Client Components should import from `@/data/categoryLabels`
 * instead, so the database layer never reaches the browser bundle.
 */

export async function getProjectCategories() {
  const counts = await getCategoryCounts();

  return CATEGORY_DEFINITIONS.map((category) => ({
    ...category,
    count: counts[category.slug] ?? 0,
  }));
}

/** Filter options including the "all" entry, with counts. */
export async function getFilterOptions() {
  const [total, categories] = await Promise.all([
    getTotalProjectCount(),
    getProjectCategories(),
  ]);

  return [{ slug: "all", label: ALL_LABEL, count: total }, ...categories];
}

export { ALL_LABEL, CATEGORY_DEFINITIONS, getCategoryLabel };


