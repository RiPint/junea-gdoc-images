"use server";

import {
  getDatabase,
  findTodoById,
  createTodo as dbCreateTodo,
  updateTodo as dbUpdateTodo,
  softDeleteTodo,
  getNextTodoPosition,
  decodeId,
  encodeId,
} from "@junea/database";
import { getWeddingId } from "@/lib/wedding";
import { createTodoSchema, updateTodoSchema } from "@/lib/validation";

export async function createTodo(input: { title: string }) {
  const parsed = createTodoSchema.safeParse(input);
  if (!parsed.success) {
    throw new Error("Invalid input");
  }
  const data = parsed.data;

  const weddingId = await getWeddingId();
  if (!weddingId) {
    throw new Error("Unauthorized or no wedding found");
  }

  const db = getDatabase();
  const position = await getNextTodoPosition(db, weddingId);

  const todo = await dbCreateTodo(db, {
    weddingId,
    title: data.title,
    position,
  });

  return {
    ...todo,
    id: encodeId(todo.id),
  };
}

export async function updateTodo(id: string, input: {
  title?: string;
  status?: "todo" | "in_progress" | "completed";
  dueDate?: Date | null;
}) {
  const parsed = updateTodoSchema.safeParse(input);
  if (!parsed.success) {
    throw new Error("Invalid input");
  }
  const data = parsed.data;

  const weddingId = await getWeddingId();
  if (!weddingId) {
    throw new Error("Unauthorized or no wedding found");
  }

  const numericId = decodeId(id);
  if (numericId === null) {
    throw new Error("Invalid todo ID");
  }

  const db = getDatabase();
  const existingTodo = await findTodoById(db, numericId);

  if (!existingTodo || existingTodo.weddingId !== weddingId) {
    throw new Error("Todo not found");
  }

  const updateData: Record<string, unknown> = {};
  if (data.title !== undefined) updateData.title = data.title;
  if (data.status !== undefined) updateData.status = data.status;
  if (data.dueDate !== undefined) updateData.dueDate = data.dueDate;

  const todo = await dbUpdateTodo(db, numericId, updateData);

  return {
    ...todo,
    id: encodeId(todo.id),
  };
}

export async function deleteTodo(id: string) {
  const weddingId = await getWeddingId();
  if (!weddingId) {
    throw new Error("Unauthorized or no wedding found");
  }

  const numericId = decodeId(id);
  if (numericId === null) {
    throw new Error("Invalid todo ID");
  }

  const db = getDatabase();
  const existingTodo = await findTodoById(db, numericId);

  if (!existingTodo || existingTodo.weddingId !== weddingId) {
    throw new Error("Todo not found");
  }

  await softDeleteTodo(db, numericId);

  return { success: true };
}
