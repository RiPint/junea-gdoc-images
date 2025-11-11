import { eq } from "drizzle-orm";
import type { Database } from "../client";
import * as schema from "../schemas";

export const listUsers = async (db: Database) => {
  return db.select().from(schema.users).orderBy(schema.users.createdAt);
};

export const findUserByEmail = async (db: Database, email: string) => {
  const [user] = await db
    .select()
    .from(schema.users)
    .where(eq(schema.users.email, email.toLowerCase()));

  return user ?? null;
};

export const createUser = async (
  db: Database,
  input: Omit<typeof schema.users.$inferInsert, "createdAt">
) => {
  const [user] = await db
    .insert(schema.users)
    .values({
      ...input,
      email: input.email.toLowerCase()
    })
    .returning();

  return user;
};

