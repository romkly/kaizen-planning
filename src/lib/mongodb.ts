import mongoose from "mongoose";

declare global {
  var kaizenMongoPromise: Promise<typeof mongoose> | undefined;
}

export function connectToDatabase() {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("MONGODB_URI is missing in .env.local");

  // Share pending connections across requests and dev reloads. Retry after a failed connection.
  return (globalThis.kaizenMongoPromise ??= mongoose
    .connect(uri)
    .catch((error) => {
      globalThis.kaizenMongoPromise = undefined;
      throw error;
    }));
}
