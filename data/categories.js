import { getCategoryCounts, getTotalProjectCount } from "@/lib/projects";
import {
  ALL_LABEL,
  CATEGORY_DEFINITIONS,
  getCategoryLabel,
} from "@/data/categoryLabels";

/**
 * Server-side category helpers: labels plus live counts from the data layer.
 * Client Components should import from `@/data/categoryLabels` instead, so the
 * portfolio records never end up in the browser bundle.
 */

export function getProjectCategories() {
  const counts = getCategoryCounts();

  return CATEGORY_DEFINITIONS.map((category) => ({
    ...category,
    count: counts[category.slug] ?? 0,
  }));
}

/** Filter options including the "all" entry, with counts. */
export function getFilterOptions() {
  return [
    { slug: "all", label: ALL_LABEL, count: getTotalProjectCount() },
    ...getProjectCategories(),
  ];
}

export { ALL_LABEL, CATEGORY_DEFINITIONS, getCategoryLabel };

