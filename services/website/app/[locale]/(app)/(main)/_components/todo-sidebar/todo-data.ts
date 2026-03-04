import { auth } from "@/lib/auth";
import {
  getDatabase,
  findWeddingsByOrganizer,
  findTodosByWedding,
  encodeId,
} from "@junea/database";

export type TodoItem = {
  id: string;
  title: string;
  status: "todo" | "in_progress" | "completed";
  dueDate: Date | null;
};

export type TodoSidebarData = {
  items: TodoItem[];
  completedCount: number;
  totalCount: number;
};

export async function fetchTodoData(): Promise<TodoSidebarData> {
  const session = await auth();
  if (!session?.user?.id) return { items: [], completedCount: 0, totalCount: 0 };

  const db = getDatabase();
  const weddings = await findWeddingsByOrganizer(db, session.user.id);
  if (weddings.length === 0) return { items: [], completedCount: 0, totalCount: 0 };

  const weddingId = weddings[0].id;
  const rawTodos = await findTodosByWedding(db, weddingId);

  const items: TodoItem[] = rawTodos.map((todo) => ({
    id: encodeId(todo.id),
    title: todo.title,
    status: todo.status,
    dueDate: todo.dueDate,
  }));

  const completedCount = items.filter((item) => item.status === "completed").length;

  return {
    items,
    completedCount,
    totalCount: items.length,
  };
}
