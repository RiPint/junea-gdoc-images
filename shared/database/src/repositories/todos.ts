import { eq, isNull, and, sql, max, asc, desc } from "drizzle-orm";
import type { Database } from "../client";
import * as schema from "../schemas";

export function findTodoById(db: Database, id: number) {
  return db.query.todos.findFirst({
    where: (todos, { eq, isNull, and }) =>
      and(eq(todos.id, id), isNull(todos.deletedAt)),
  });
}

export function findTodosByWedding(db: Database, weddingId: number) {
  return db.select()
    .from(schema.todos)
    .where(
      and(
        eq(schema.todos.weddingId, weddingId),
        isNull(schema.todos.deletedAt)
      )
    )
    .orderBy(
      // Unfinished first (todo/in_progress = 0), completed last (= 1)
      asc(sql`CASE WHEN ${schema.todos.status} = 'completed' THEN 1 ELSE 0 END`),
      // Within each group, most recently updated first
      desc(schema.todos.updatedAt)
    );
}

export async function createTodo(
  db: Database,
  input: typeof schema.todos.$inferInsert
) {
  const [todo] = await db
    .insert(schema.todos)
    .values(input)
    .returning();

  return todo;
}

export async function updateTodo(
  db: Database,
  id: number,
  input: Partial<Omit<typeof schema.todos.$inferInsert, "id" | "createdAt">>
) {
  const [todo] = await db
    .update(schema.todos)
    .set(input)
    .where(eq(schema.todos.id, id))
    .returning();

  return todo;
}

export async function softDeleteTodo(db: Database, id: number) {
  const [todo] = await db
    .update(schema.todos)
    .set({ deletedAt: new Date() })
    .where(eq(schema.todos.id, id))
    .returning();

  return todo;
}

export async function getNextTodoPosition(db: Database, weddingId: number): Promise<number> {
  const result = await db
    .select({ maxPosition: max(schema.todos.position) })
    .from(schema.todos)
    .where(
      and(
        eq(schema.todos.weddingId, weddingId),
        isNull(schema.todos.deletedAt)
      )
    );

  return (result[0]?.maxPosition ?? -1) + 1;
}
