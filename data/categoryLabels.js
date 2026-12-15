/**
 * Presentation-only category metadata. This module has no dependencies so it
 * can be imported by Client Components without pulling the portfolio records
 * into the browser bundle.
 */
export const ALL_LABEL = "All Projects";

/** The eleven portfolio categories, in gallery filter order. */
export const CATEGORY_DEFINITIONS = [
  { slug: "sitting-room", label: "Sitting Rooms" },
  { slug: "kitchen", label: "Kitchens" },
  { slug: "bedroom", label: "Bedrooms" },
  { slug: "exterior", label: "Exteriors" },
  { slug: "ongoing", label: "Ongoing" },
  { slug: "dinning", label: "Dining" },
  { slug: "office", label: "Offices" },
  { slug: "walldrope", label: "Wall Drope" },
  { slug: "wall-design", label: "Wall Design" },
  { slug: "door-design", label: "Door Design" },
  { slug: "boutique-design", label: "Boutique Design" },
];

const LABELS = Object.fromEntries(
  CATEGORY_DEFINITIONS.map(({ slug, label }) => [slug, label])
);

export function getCategoryLabel(slug) {
  if (!slug || slug === "all") return ALL_LABEL;
  return LABELS[slug] ?? slug.replace(/-/g, " ");
}
