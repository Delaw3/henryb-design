import mongoose from "mongoose";

/** Portfolio category — 11 fixed slugs, labels and display order. */
const CategorySchema = new mongoose.Schema(
  {
    slug: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
      maxlength: 60,
    },
    label: { type: String, required: true, trim: true, maxlength: 80 },
    sortOrder: { type: Number, default: 0 },
  },
  { timestamps: true, collection: "categories" }
);

export default mongoose.models.Category ??
  mongoose.model("Category", CategorySchema);
