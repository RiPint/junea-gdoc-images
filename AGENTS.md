# Junea Agent Handbook

## Project Overview

- Junea is a pnpm workspace hosting multiple Next.js 16 / React 19 applications, shared TypeScript libraries, and SST infrastructure code.
- Shared database access and schemas live in `shared/database`, powered by Drizzle ORM and Postgres (local development uses Docker Compose; production targets Aurora Serverless).
- Preferred coding style favors explicit declarations (`function doThing() {}`) for named exports, keeping arrow functions for callbacks and inline usage.

## Key Commands

### Workspace Root (`/home/Greenshard/cantem/junea`)

- `pnpm install` – install all workspace dependencies.
- `pnpm dev` – run all services in parallel for rapid iteration.
- `pnpm build` – build every package.
- `pnpm lint` – **run after significant changes** to confirm workspace-wide health.
- `pnpm test` – execute package tests (when defined).
- `pnpm db:generate` – generate Drizzle migrations via the shared database package.
- `pnpm db:migrate` – apply migrations to the configured database.
- `pnpm db:up` / `pnpm db:down` / `pnpm db:logs` – manage the local Postgres Docker container.

### Public Website (`services/website`)

- `pnpm --filter @junea/website dev` – start the marketing site with Next.js.
- `pnpm --filter @junea/website build` – build the site for production.
- `pnpm --filter @junea/website start` – run the production build locally.
- `pnpm --filter @junea/website lint` – lint the website codebase.

### Admin Dashboard (`services/admin-website`)

- `pnpm --filter @junea/admin-website dev` – start the admin app.
- `pnpm --filter @junea/admin-website build` – build for production.
- `pnpm --filter @junea/admin-website start` – serve the production bundle.
- `pnpm --filter @junea/admin-website lint` – lint the admin codebase.

### Shared Database (`shared/database`)

- `pnpm --filter @junea/database db:generate -- --name=<migration_name>` – create migrations with Drizzle Kit (choose expressive `--name=` values).
- `pnpm --filter @junea/database db:migrate` – apply migrations using Drizzle Kit.

### Infrastructure (`infra`)

- `pnpm --filter @junea/infra dev` – run SST in development mode.
- `pnpm --filter @junea/infra deploy` – deploy infrastructure.
- `pnpm --filter @junea/infra remove` – tear down deployed stacks.

## Development Practices

- **Use named function declarations** (`function fetchUsers() {}`) for exported helpers so other agents understand their intent at a glance.
- Favor `viewTransition` APIs when implementing route or UI transitions in Next.js to keep animations fluid across the apps.
- After large refactors or feature work, run `pnpm lint` in the workspace root before sending changes for review or committing.
- Keep TypeScript types in shared packages authoritative; reuse existing schema/helpers instead of re-implementing logic per app.
- The apps target Next.js 16 running on React 19 with the new compiler; write components and hooks that align with the latest React features and compiler expectations.

## Database Workflow

- Local development expects a Postgres instance on `postgres://postgres:postgres@localhost:5432/junea`. Launch it with `pnpm db:up` and apply migrations with `pnpm db:migrate`.
- When creating migrations, work within `shared/database`. Run `pnpm db:generate -- --name=<descriptive_change>` after schema updates; follow with `pnpm db:migrate` to verify the migration.
- Commit generated migration files alongside the schema changes.

## Authentication (WorkOS)

- Use `ensureSignedIn: true` for routes requiring authenticated users.
- **Server components**: import `withAuth` from `@workos-inc/authkit-nextjs`, call `await withAuth({ ensureSignedIn: true })` to get `user`.
- **Wrap auth calls in Suspense**: wrap components calling `withAuth` in `<Suspense>` to avoid blocking page render.
- **Client components**: import `useAuth` from `@workos-inc/authkit-nextjs/components`, destructure `{ user, loading }` from `useAuth({ ensureSignedIn: true })`.
- Users without valid sessions are automatically redirected to AuthKit.
- **Sign out**: import `signOut`, create a form with server action `action={async () => { "use server"; await signOut(); }}`.

## Environment Variables

- **Local development:** Copy `.env.example` files to `.env.local` in the root and each service directory. The `.env.local` files are gitignored and should contain your local secrets.
- **Production deployment:** Use SST Resource linking for infrastructure (database, etc.) and SST Secrets (`sst secret set`) for API keys and sensitive data.
- **See `ENVIRONMENT.md`** for comprehensive guide on managing environment variables across local and deployed environments.
- Never commit `.env.local` or files containing real secrets. Always use `.env.example` as templates.

## Additional Notes

- Aurora Serverless backs production—keep SQL and migrations compatible with standard Postgres features.
- Coordinate any infrastructure changes through the SST app in `infra`; tests in app packages should not assume infrastructure modifications unless explicitly wired.
- Both Next.js apps are configured with Turbopack (fast dev builds), Cache Components (PPR), and streaming support via OpenNext.

