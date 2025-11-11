import { sql } from "drizzle-orm";
import {
  getDatabase,
  resetDatabase,
  type DatabaseOptions,
} from "../client";

export interface VerifyDatabaseConnectionOptions extends DatabaseOptions {}

export async function verifyDatabaseConnection(
  options: VerifyDatabaseConnectionOptions = {}
): Promise<void> {
  const db = getDatabase(options);
  await db.execute(sql`select 1 as result`);
}

export async function closeVerifiedDatabaseConnection(): Promise<void> {
  await resetDatabase();
}

