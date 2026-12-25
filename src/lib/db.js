import mongoose from "mongoose";

const cached = globalThis.mongoose || { connection: null, promise: null };
globalThis.mongoose = cached;

export async function connectDB() {
  if (cached.connection?.connection?.readyState === 1) return cached.connection;

  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("MONGODB_URI is not configured");

  try {
    if (!cached.promise) {
      cached.promise = (async () => {
        let lastError;
        for (let attempt = 1; attempt <= 2; attempt += 1) {
          try {
            return await mongoose.connect(uri, {
              serverSelectionTimeoutMS: 5000,
              connectTimeoutMS: 5000,
              socketTimeoutMS: 10000,
            });
          } catch (error) {
            lastError = error;
            if (attempt < 2) await new Promise((resolve) => setTimeout(resolve, 250));
          }
        }
        throw lastError;
      })();
    }
    cached.connection = await cached.promise;
    return cached.connection;
  } catch (error) {
    cached.promise = null;
    throw error;
  }
}
