import mongoose from "mongoose";
import dns from "node:dns";

const cached = globalThis.mongoose || { connection: null, promise: null, indexesReady: false };
globalThis.mongoose = cached;

export async function connectDB() {
  if (cached.connection?.connection?.readyState === 1) return cached.connection;

  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("MONGODB_URI is not configured");

  // This environment's default resolver refuses MongoDB SRV lookups.
  dns.setServers(["8.8.8.8", "8.8.4.4"]);

  try {
    if (!cached.promise) {
      cached.promise = (async () => {
        let lastError;
        for (let attempt = 1; attempt <= 3; attempt += 1) {
          try {
            return await mongoose.connect(uri, { serverSelectionTimeoutMS: 10000 });
          } catch (error) {
            lastError = error;
            if (attempt < 3) await new Promise((resolve) => setTimeout(resolve, 1000 * attempt));
          }
        }
        throw lastError;
      })();
    }
    cached.connection = await cached.promise;
    if (!cached.indexesReady) {
      await cached.connection.connection.db.collection("qrcodes").createIndex({ createdAt: -1 });
      cached.indexesReady = true;
    }
    return cached.connection;
  } catch (error) {
    cached.promise = null;
    throw error;
  }
}
