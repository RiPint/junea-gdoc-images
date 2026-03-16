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
import { getAuthenticatedWeddingId, withValidation } from "@/lib/action-utils";
import { createTodoSchema, updateTodoSchema } from "@/lib/validation";

export async function createTodo(input: { title: string }) {
  const { data, weddingId, db } = await withValidation(input, createTodoSchema);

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
  const { data, weddingId, db } = await withValidation(input, updateTodoSchema);

  const numericId = decodeId(id);
  if (numericId === null) {
    throw new Error("Invalid todo ID");
  }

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
  const weddingId = await getAuthenticatedWeddingId();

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
