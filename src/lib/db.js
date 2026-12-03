import { MongoClient } from "mongodb";

// Shared MongoDB access for app API routes. Uses the same connection string
// and `client.db()` resolution as the Better Auth instance in src/lib/auth.js,
// so events land in the same database as auth collections.
//
// The client is cached on globalThis so Next.js dev HMR re-evaluating this
// module doesn't open a new connection pool on every reload.
const globalWithMongo = globalThis;

export function getDb() {
  if (!globalWithMongo.__mongoClient) {
    globalWithMongo.__mongoClient = new MongoClient(
      process.env.MONGODB_DATABASE_URI,
      // Fail fast when the DB is down instead of hanging the request
      // for the driver's default 30s server-selection timeout.
      { serverSelectionTimeoutMS: 5000 }
    );
  }
  return globalWithMongo.__mongoClient.db();
}
