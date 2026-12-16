import mongoose from "mongoose";

/**
 * Persistent rate-limit counters for the public inquiry endpoint.
 *
 * Vercel functions are stateless and horizontally scaled, so an in-memory
 * limiter is not a real control. These records live in MongoDB (shared by all
 * instances) and expire automatically via a TTL index. Only a salted hash of
 * the client identifier is stored — never a raw IP address.
 */
const RateLimitSchema = new mongoose.Schema(
  {
    key: { type: String, required: true, unique: true, maxlength: 80 },
    count: { type: Number, default: 0, min: 0 },
    expiresAt: { type: Date, required: true },
  },
  { timestamps: true, collection: "rateLimits" }
);

// MongoDB removes expired windows automatically.
RateLimitSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export default mongoose.models.RateLimit ??
  mongoose.model("RateLimit", RateLimitSchema);
