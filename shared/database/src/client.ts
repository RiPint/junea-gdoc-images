import postgres from "postgres";
import { drizzle, type PostgresJsDatabase } from "drizzle-orm/postgres-js";
import { sql } from "drizzle-orm";
import * as schema from "./schemas";

export { sql };

type PostgresClient = ReturnType<typeof postgres>;
type PostgresOptions = Parameters<typeof postgres>[1];

export type Database = PostgresJsDatabase<typeof schema>;

export interface DatabaseOptions {
  connectionString?: string;
  client?: PostgresClient;
  clientOptions?: PostgresOptions;
}

let cachedClient: PostgresClient | undefined;
let cachedDb: Database | undefined;

const createDrizzle = (client: PostgresClient): Database => {
  return drizzle(client, { schema });
};

export const getDatabase = (options: DatabaseOptions = {}): Database => {
  if (options.client) {
    return createDrizzle(options.client);
  }

  if (!cachedDb) {
    const connectionString = options.connectionString ?? process.env.DATABASE_URL;
    if (!connectionString) {
      throw new Error(
        "DATABASE_URL is not defined. Provide a connection string or set the environment variable."
      );
    }

    cachedClient = postgres(connectionString, options.clientOptions);
    cachedDb = createDrizzle(cachedClient);
  }

  return cachedDb;
};

export const resetDatabase = async (): Promise<void> => {
  if (cachedClient) {
    await cachedClient.end?.();
  }

  cachedClient = undefined;
  cachedDb = undefined;
};

export { schema };
