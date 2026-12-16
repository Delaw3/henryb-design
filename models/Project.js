import mongoose from "mongoose";
import { CATEGORY_DEFINITIONS } from "../data/categoryLabels.js";

const CATEGORY_SLUGS = CATEGORY_DEFINITIONS.map(({ slug }) => slug);

/**
 * Portfolio project.
 *
 * `_id` (ObjectId) is the document identity. `legacyId` keeps the original
 * numeric id for provenance only — those ids contain duplicates and are never
 * used as a key. `slug` is derived from the image path and is unique.
 */
const ProjectSchema = new mongoose.Schema(
  {
    legacyId: { type: Number },
    slug: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
      maxlength: 160,
    },
    title: { type: String, required: true, trim: true, maxlength: 140 },
    description: { type: String, default: "", trim: true, maxlength: 2000 },
    altText: { type: String, default: "", trim: true, maxlength: 240 },
    category: {
      type: String,
      required: true,
      enum: CATEGORY_SLUGS,
      trim: true,
    },
    imageUrl: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      maxlength: 600,
    },
    width: { type: Number, min: 0 },
    height: { type: Number, min: 0 },
    isFeatured: { type: Boolean, default: false },
    isPublished: { type: Boolean, default: true },
    sortOrder: { type: Number, default: 0 },
  },
  { timestamps: true, collection: "projects" }
);

// Gallery: filter by category, ordered by sortOrder (published only).
ProjectSchema.index(
  { category: 1, sortOrder: 1 },
  { partialFilterExpression: { isPublished: true } }
);

// Homepage: the featured selection, ordered.
ProjectSchema.index(
  { isFeatured: 1, sortOrder: 1 },
  { partialFilterExpression: { isPublished: true, isFeatured: true } }
);

// "All projects" listing ordered by sortOrder.
ProjectSchema.index({ isPublished: 1, sortOrder: 1 });

export default mongoose.models.Project ??
  mongoose.model("Project", ProjectSchema);
