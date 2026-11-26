import mongoose, { type InferSchemaType, type Model, type Schema } from "mongoose";
import { env } from "./env";

interface MongooseGlobalCache {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
}

declare global {
  var __ananMongooseCache: MongooseGlobalCache | undefined;
}

const cached: MongooseGlobalCache = globalThis.__ananMongooseCache ?? {
  conn: null,
  promise: null,
};
globalThis.__ananMongooseCache = cached;

export async function connectDB(): Promise<typeof mongoose> {
  if (!env.MONGODB_URI) {
    throw new Error("MONGODB_URI is not configured in environment variables");
  }

  if (cached.conn && mongoose.connection.readyState === 1) {
    return cached.conn;
  }

  if (!cached.promise) {
    mongoose.set("strictQuery", true);
    cached.promise = mongoose
      .connect(env.MONGODB_URI, {
        dbName: env.MONGODB_DB_NAME,
        maxPoolSize: 10,
        serverSelectionTimeoutMS: 5000,
      })
      .then((m) => m)
      .catch((err) => {
        cached.promise = null;
        throw err;
      });
  }

  cached.conn = await cached.promise;
  return cached.conn;
}

export async function withTransaction<T>(
  fn: (session?: mongoose.ClientSession) => Promise<T>
): Promise<T> {
  await connectDB();
  const session = await mongoose.startSession();
  try {
    let result!: T;
    await session.withTransaction(async () => {
      result = await fn(session);
    });
    return result;
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    if (msg.includes("Transaction numbers are only allowed on a replica set")) {
      return fn(undefined);
    }
    throw err;
  } finally {
    await session.endSession();
  }
}

export function getModel<TSchema extends Schema>(
  name: string,
  schema: TSchema
): Model<InferSchemaType<TSchema>> {
  const existing = mongoose.models[name] as Model<InferSchemaType<TSchema>> | undefined;
  if (existing) return existing;
  return mongoose.model<InferSchemaType<TSchema>>(name, schema);
}
