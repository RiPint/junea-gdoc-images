import { pgTable, pgEnum, serial, varchar, timestamp, integer } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { weddings } from "./weddings";

export const todoStatusEnum = pgEnum("todo_status", ["todo", "in_progress", "completed"]);

export const todos = pgTable("todos", {
  id: serial("id").primaryKey(),
  weddingId: integer("wedding_id").references(() => weddings.id).notNull(),
  title: varchar("title", { length: 255 }).notNull(),
  status: todoStatusEnum("status").default("todo").notNull(),
  dueDate: timestamp("due_date"),
  position: integer("position").default(0).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull().$onUpdate(() => new Date()),
  deletedAt: timestamp("deleted_at"),
});

export const todosRelations = relations(todos, ({ one }) => ({
  wedding: one(weddings, {
    fields: [todos.weddingId],
    references: [weddings.id],
  }),
}));

export type Todo = typeof todos.$inferSelect;
export type NewTodo = typeof todos.$inferInsert;
