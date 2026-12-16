import { createHash } from "node:crypto";
import { dbConnect } from "@/lib/mongodb";
import RateLimit from "@/models/RateLimit";

/**
 * Persistent, serverless-safe rate limiting.
 *
 * Vercel functions are stateless, so an in-memory counter would reset on every
 * cold start and differ between instances. Counters live in MongoDB instead
 * (shared across all instances) and are removed automatically by a TTL index.
 *
 * The identifier (client IP) is never stored raw — only a salted SHA-256 hash.
 * For higher volume, a managed limiter (Upstash Redis / Vercel Firewall) can be
 * layered in front without changing the call site.
 */

const DEFAULT_LIMIT = 5;
const DEFAULT_WINDOW_MS = 10 * 60 * 1000; // 10 minutes

function hashIdentifier(identifier) {
  const salt = process.env.RATE_LIMIT_SALT ?? "henryb-inquiries";
  return createHash("sha256").update(`${salt}:${identifier}`).digest("hex").slice(0, 48);
}

export async function consumeRateLimit({
  identifier,
  limit = DEFAULT_LIMIT,
  windowMs = DEFAULT_WINDOW_MS,
}) {
  await dbConnect();

  const key = hashIdentifier(identifier || "anonymous");
  const now = Date.now();

  const record = await RateLimit.findOne({ key }).lean();

  // New window (or the previous one already expired).
  if (!record || new Date(record.expiresAt).getTime() <= now) {
    const expiresAt = new Date(now + windowMs);
    try {
      await RateLimit.updateOne(
        { key },
        { $set: { count: 1, expiresAt } },
        { upsert: true }
      );
    } catch (error) {
      // Two concurrent first requests can race the upsert; the unique index
      // rejects one of them, which is safe to treat as an increment.
      if (error?.code !== 11000) throw error;
      await RateLimit.updateOne({ key }, { $set: { count: 1, expiresAt } });
    }

    return { allowed: true, remaining: limit - 1, retryAfterSeconds: 0 };
  }

  if (record.count >= limit) {
    return {
      allowed: false,
      remaining: 0,
      retryAfterSeconds: Math.max(
        1,
        Math.ceil((new Date(record.expiresAt).getTime() - now) / 1000)
      ),
    };
  }

  await RateLimit.updateOne({ key }, { $inc: { count: 1 } });

  return {
    allowed: true,
    remaining: Math.max(0, limit - record.count - 1),
    retryAfterSeconds: 0,
  };
}

export { DEFAULT_LIMIT, DEFAULT_WINDOW_MS };
