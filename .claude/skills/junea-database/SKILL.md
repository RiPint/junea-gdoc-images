---
name: junea-database
description: "Use when working with database schemas, migrations, Drizzle ORM, or the repository pattern. Triggers on: schema, migration, drizzle, repository, pgTable, pgEnum, database table, db query."
---

# Junea Database Patterns

## Schema Organization

Schemas live in `shared/database/src/schemas/`:
- Each domain has its own file (e.g., `weddings.ts`, `budget-items.ts`, `payments.ts`)
- All schemas re-exported from `shared/database/src/schemas/index.ts`
- Use `pgTable`, `pgEnum` for definitions
- Always include `createdAt`, `updatedAt` with `$onUpdate(() => new Date())`
- Use soft deletes with `deletedAt` for recoverable data

```typescript
import { pgTable, serial, text, timestamp } from "drizzle-orm/pg-core";

export const budgetItems = pgTable("budget_items", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  weddingId: integer("wedding_id").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull().$onUpdate(() => new Date()),
  deletedAt: timestamp("deleted_at"),
});
```

## Repository Pattern

Repositories live in `shared/database/src/repositories/`:
- Each domain has a repository file
- Export functions for CRUD operations
- Always filter out soft-deleted records with `isNull(table.deletedAt)`
- Use transactions for multi-table operations

```typescript
import { db } from "../client";
import { budgetItems } from "../schemas";
import { eq, isNull, and } from "drizzle-orm";

export async function getBudgetItemsByWeddingId(weddingId: number) {
  return db
    .select()
    .from(budgetItems)
    .where(and(
      eq(budgetItems.weddingId, weddingId),
      isNull(budgetItems.deletedAt)
    ));
}

export async function softDeleteBudgetItem(id: number) {
  return db
    .update(budgetItems)
    .set({ deletedAt: new Date() })
    .where(eq(budgetItems.id, id));
}
```

## Migration Workflow

### Creating Migrations

```bash
# Generate migration after schema changes
bun --filter @junea/database run db:generate -- --name=add_payment_status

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
