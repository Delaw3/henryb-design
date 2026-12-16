import mongoose from "mongoose";

/**
 * Editable site content (contact details, hero slides, certificate URL…).
 * Phase 2 keeps the current static siteSettings.js as the read source; this
 * collection is created and indexed ready for the Phase 3 admin panel.
 */
const SiteSettingSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      maxlength: 60,
    },
    value: { type: mongoose.Schema.Types.Mixed, required: true },
  },
  { timestamps: true, collection: "siteSettings" }
);

export default mongoose.models.SiteSetting ??
  mongoose.model("SiteSetting", SiteSettingSchema);
