# Junea Monorepo

This repository houses the Junea platform, including Next.js applications, shared libraries, and infrastructure code provisioned with SST.

## Structure

- `services`
  - `website` – Public-facing Next.js 16 / React 19 marketing site.
  - `admin-website` – Internal Next.js 16 / React 19 admin dashboard.
- `shared`
  - `config` – Environment-aware configuration helpers.
  - `utils` – Cross-cutting utility functions.
  - `database` – Drizzle ORM schema and database helpers reused by all apps.
- `infra` – Infrastructure as code powered by SST.

## Getting Started

Install dependencies:

```bash
pnpm install
```

Run the marketing website locally:

```bash
pnpm --filter @junea/website dev
```

Run the admin dashboard locally:

```bash
pnpm --filter @junea/admin-website dev
```

Manage shared database artifacts:

```bash
pnpm db:generate # runs drizzle-kit generate using shared config
pnpm db:migrate  # applies migrations through drizzle-kit
```

## Local Database

A Docker Compose configuration is provided for local development.

- Start Postgres: `pnpm db:up` (or `docker compose up -d postgres`)
- Stop and remove container: `pnpm db:down`
- Tail logs: `pnpm db:logs`

The container exposes port `5433`, creates a `junea` database with `postgres` / `postgres` credentials, and persists data in the `postgres-data` volume. This matches the default `DATABASE_URL=postgres://postgres:postgres@localhost:5433/junea` expected by the Drizzle configuration. After starting the container, run `pnpm db:migrate` to apply migrations locally.

## Tooling

- [pnpm](https://pnpm.io/) manages workspace dependencies.
- [Next.js](https://nextjs.org/) v16 and [React](https://react.dev/) v19 power the web applications.
- [Drizzle ORM](https://orm.drizzle.team/) defines shared database schema and migrations.
- [SST](https://sst.dev/) provisions and deploys infrastructure.

## Testing

Integration tests validate that each package can reach the shared Postgres database via the common Drizzle client.

- Ensure `DATABASE_URL` is configured and the local Postgres instance is running (e.g. `pnpm db:up` followed by `pnpm db:migrate`).
- Run `pnpm --filter @junea/database test` to exercise the shared database layer.
- Run `pnpm --filter @junea/website test` to check the marketing site integration.
- Run `pnpm --filter @junea/admin-website test` to check the admin dashboard integration.

All tests share the same connection helper and will report a clear error if the database can't be reached.
