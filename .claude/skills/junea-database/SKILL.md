---
name: junea-database
description: "Use when working with database schemas, migrations, Drizzle ORM, or the repository pattern. Triggers on: schema, migration, drizzle, repository, pgTable, pgEnum, database table, db query."
---

# Junea Database Patterns

## Schema Organization

Schemas live in `shared/database/src/schemas/`:
- Each domain has its own file (e.g., `weddings.ts`, `budget-items.ts`, `payments.ts`)
- All schemas re-exported from `shared/database/src/schemas/index.ts`
- Always include `createdAt`, `updatedAt` with `$onUpdate(() => new Date())`
- Use soft deletes with `deletedAt` for recoverable data
- Export inferred types for Select and Insert

```typescript
import {
  pgTable,
  pgEnum,
  serial,
  integer,
  varchar,
  text,
  timestamp,
} from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { weddings } from "./weddings";

// Define enums for status fields
export const budgetItemStatusEnum = pgEnum("budget_item_status", [
  "pending",
  "to_pay",
  "deposit_paid",
  "paid",
]);

export type BudgetItemStatus = (typeof budgetItemStatusEnum.enumValues)[number];

export const budgetItems = pgTable("budget_items", {
  id: serial("id").primaryKey(),
  weddingId: integer("wedding_id")
    .references(() => weddings.id)
    .notNull(),
  title: varchar("title", { length: 255 }).notNull(),
  status: budgetItemStatusEnum("status").default("pending").notNull(),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at")
    .defaultNow()
    .notNull()
    .$onUpdate(() => new Date()),
  deletedAt: timestamp("deleted_at"),
});

// Define relations for query API
export const budgetItemsRelations = relations(budgetItems, ({ one, many }) => ({
  wedding: one(weddings, {
    fields: [budgetItems.weddingId],
    references: [weddings.id],
  }),
  payments: many(payments),
}));

// Export inferred types
export type BudgetItem = typeof budgetItems.$inferSelect;
export type NewBudgetItem = typeof budgetItems.$inferInsert;
```

## Repository Pattern

Repositories live in `shared/database/src/repositories/`:
- Each domain has a repository file
- **All functions take `db: Database` as first parameter** (dependency injection)
- Always filter out soft-deleted records with `isNull(table.deletedAt)`
- Use relational query API (`db.query`) for reads with relations
- Use standard API (`db.select/insert/update`) for writes

```typescript
import { eq, isNull, and } from "drizzle-orm";
import type { Database } from "../client";
import * as schema from "../schemas";

// Read with relations using query API
export function findBudgetItemById(db: Database, id: number) {
  return db.query.budgetItems.findFirst({
    where: (budgetItems, { eq, isNull, and }) =>
      and(eq(budgetItems.id, id), isNull(budgetItems.deletedAt)),
    with: {
      payments: {
        where: (payments, { isNull }) => isNull(payments.deletedAt),
        orderBy: (payments, { desc }) => [desc(payments.paidAt)],
      },
    },
  });
}

// List with relations
export function findBudgetItemsByWedding(db: Database, weddingId: number) {
  return db.query.budgetItems.findMany({
    where: (budgetItems, { eq, isNull, and }) =>
      and(eq(budgetItems.weddingId, weddingId), isNull(budgetItems.deletedAt)),
    orderBy: (budgetItems, { asc }) => [asc(budgetItems.title)],
    with: {
      payments: {
        where: (payments, { isNull }) => isNull(payments.deletedAt),
      },
    },
  });
}

// Create - use standard API with returning()
export async function createBudgetItem(
  db: Database,
  input: typeof schema.budgetItems.$inferInsert
) {
  const [budgetItem] = await db
    .insert(schema.budgetItems)
    .values(input)
    .returning();

  return budgetItem;
}

// Update - use standard API with returning()
export async function updateBudgetItem(
  db: Database,
  id: number,
  input: Partial<Omit<typeof schema.budgetItems.$inferInsert, "id" | "createdAt">>
) {
  const [budgetItem] = await db
    .update(schema.budgetItems)
    .set(input)
    .where(eq(schema.budgetItems.id, id))
    .returning();

  return budgetItem;
}

// Soft delete
export async function softDeleteBudgetItem(db: Database, id: number) {
  const [budgetItem] = await db
    .update(schema.budgetItems)
    .set({ deletedAt: new Date() })
    .where(eq(schema.budgetItems.id, id))
    .returning();

  return budgetItem;
}
```

## Database Client

```typescript
import { getDatabase, type Database } from "@junea/database";

// Get database instance
const db = getDatabase();

// Use in server actions/API routes
export async function myServerAction() {
  const db = getDatabase();
  return findBudgetItemsByWedding(db, weddingId);
}
```

## ID Encoding (Sqids)

All IDs are encoded before sending to frontend. See CLAUDE.md for patterns.

```typescript
import { encodeId, decodeId, decodeIdOrThrow, isValidEncodedId } from "@junea/database";

encodeId(42)                        // → "K3Tf9"
decodeId("K3Tf9")                   // → 42 | null
decodeIdOrThrow("K3Tf9", "guest")   // → 42 or throws
isValidEncodedId("K3Tf9")           // → true
```

## Migration Workflow

### Creating Migrations

```bash
# From workspace root - generate migration after schema changes
bun db:generate -- --name=add_payment_status

# Apply migrations locally
bun db:migrate
```

### Runtime Migrations (Production)

Migrations run at container startup via `docker-entrypoint.sh`:
1. Script executes `shared/database/src/migrate.ts`
2. Uses `drizzle-orm/postgres-js/migrator`
3. On success → Next.js starts; on failure → container exits

**Important**: Commit migration files alongside schema changes.

## Database Commands

| Command | Description |
|---------|-------------|
| `bun db:up` | Start local Postgres container |
| `bun db:down` | Stop local Postgres container |
| `bun db:logs` | View Postgres logs |
| `bun db:generate -- --name=X` | Generate migration |
| `bun db:migrate` | Apply migrations |

## Local Connection

```
postgres://postgres:postgres@localhost:5433/junea
```

## File Locations

- Schemas: `shared/database/src/schemas/`
- Repositories: `shared/database/src/repositories/`
- Client: `shared/database/src/client.ts`
- ID encoding: `shared/database/src/id-encoder.ts`
- Migrations: `shared/database/migrations/`
