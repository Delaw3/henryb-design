import mongoose from "mongoose";

/**
 * Server-only MongoDB connection.
 *
 * The URI comes from MONGODB_URI in .env.local (and Vercel env vars). It must
 * never be renamed to NEXT_PUBLIC_* and never imported from a Client Component.
 *
 * The connection promise is cached on globalThis so Next.js hot reload and
 * serverless invocations reuse it instead of opening a new pool every time.
 */

const MONGODB_URI = process.env.MONGODB_URI;
const MONGODB_DB = process.env.MONGODB_DB ?? "henryb";

if (!MONGODB_URI) {
  throw new Error(
    "MONGODB_URI is not set. Add it to .env.local (and to the Vercel project settings)."
  );
}

// Fail on unknown query fields instead of silently ignoring them.
mongoose.set("strictQuery", true);

const globalForMongoose = globalThis;

const cached = (globalForMongoose.__henrybMongoose ??= {
  conn: null,
  promise: null,
});

const TRANSIENT_ERRORS = new Set(["ENOTFOUND", "EAI_AGAIN", "ETIMEDOUT", "ECONNRESET", "ECONNREFUSED"]);
const MAX_ATTEMPTS = 5;

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const isTransient = (error) => {
  const code = error?.code || error?.cause?.code;
  if (TRANSIENT_ERRORS.has(code)) return true;
  if (error?.name === "MongooseServerSelectionError") return true;
  return /No addresses found|Server selection timed out/i.test(error?.message ?? "");
};

async function connectWithRetry(attempt = 1) {
  try {
    return await mongoose.connect(MONGODB_URI, {
      dbName: MONGODB_DB,
      bufferCommands: false,
      serverSelectionTimeoutMS: 12000,
      maxPoolSize: 10,
    });
  } catch (error) {
    if (!isTransient(error) || attempt >= MAX_ATTEMPTS) throw error;

    // DNS / server selection can blip during builds and cold starts — retry.
    await sleep(500 * attempt);
    return connectWithRetry(attempt + 1);
  }
}

export async function dbConnect() {
  if (cached.conn && mongoose.connection.readyState === 1) {
    return cached.conn;
  }

  if (!cached.promise) {
    cached.promise = connectWithRetry().catch((error) => {
      // Reset so the next request can retry instead of caching a failure.
      cached.promise = null;
      throw error;
    });
  }

  try {
    cached.conn = await cached.promise;
    return cached.conn;
  } catch (error) {
    cached.conn = null;
    throw error;
  }
}

export default dbConnect;
