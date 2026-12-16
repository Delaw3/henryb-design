import mongoose from "mongoose";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/**
 * Contact-form enquiry. Written only by POST /api/inquiries (service layer);
 * there is deliberately no public read path.
 */
const InquirySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 80,
    },
    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      maxlength: 160,
      match: [EMAIL_PATTERN, "Enter a valid email address."],
    },
    phone: { type: String, default: "", trim: true, maxlength: 32 },
    message: {
      type: String,
      required: true,
      trim: true,
      minlength: 10,
      maxlength: 3000,
    },
    source: { type: String, default: "contact-form", trim: true, maxlength: 60 },
    status: {
      type: String,
      enum: ["new", "read", "replied", "archived"],
      default: "new",
      index: true,
    },
  },
  { timestamps: true, collection: "inquiries" }
);

export default mongoose.models.Inquiry ??
  mongoose.model("Inquiry", InquirySchema);
