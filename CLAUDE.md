# Junea Agent Handbook

## Project Overview

- Bun workspace with Next.js 16 / React 19 applications
- Shared database (`shared/database`) using Drizzle ORM + Postgres
- SST infrastructure in `infra/`
- Preferred style: `function doThing() {}` for named exports, arrows for callbacks

### Services

| Service | Path | i18n |
|---------|------|------|
| Website | `services/website` | Yes (fr default, /en prefix) |
| Admin | `services/admin-website` | No |

## Key Commands

### Workspace Root

```bash
bun install              # Install all dependencies
bun dev                  # Run all services
bun lint                 # Lint workspace (run after changes)
bun test                 # Run tests
bun db:up / db:down      # Start/stop local Postgres
```

### Per-Service

```bash
bun --filter @junea/website run dev
bun --filter @junea/website run build
bun --filter @junea/admin-website run dev
```

## Development Practices

- Use `function` declarations for exports
- Favor `viewTransition` APIs for route transitions
- Run `bun lint` before committing
- Keep types in shared packages; reuse, don't duplicate
- Apps use Turbopack, PPR, and OpenNext streaming

## Environment Variables

- Local: Copy `.env.example` to `.env.local` (gitignored)
- Production: SST Resource linking + `sst secret set`
- See `ENVIRONMENT.md` for details
- Never commit secrets

---

## ID Encoding (Sqids) - ALWAYS APPLY

**Frontend NEVER sees raw numeric IDs.** All IDs are encoded/decoded at the boundary.

- **Frontend**: `string` IDs (encoded)
- **Database**: `number` IDs (raw)
- **Encoding/decoding**: Backend only

### Functions

```typescript
import { encodeId, decodeId, decodeIdOrThrow } from "@junea/database";

encodeId(42)                        // → "K3Tf9"
decodeId("K3Tf9")                   // → 42 | null
decodeIdOrThrow("K3Tf9", "guest")   // → 42 or throws
```

### Patterns

**API Routes (GET)** - Encode outgoing:
```typescript
const transformed = items.map(item => ({
  ...item,
  id: encodeId(item.id),
  relatedId: item.relatedId ? encodeId(item.relatedId) : null,
}));
```

**Server Actions** - Decode incoming, encode outgoing:
```typescript
export async function updateItem(id: string, data: Input) {
  const numericId = decodeIdOrThrow(id, "item");
  const result = await dbUpdate(numericId, data);
  return { ...result, id: encodeId(result.id) };
}
```

**Page Routes** - Decode URL params:
```typescript
export default async function Page({ params }: PageProps) {
  const { id } = await params;
  const numericId = decodeIdOrThrow(id, "item");
  // ...
}
```

### Checklist for New Endpoints

1. API GET: Encode all IDs in response
2. API POST/PATCH: Decode body IDs, encode response IDs
3. Server actions: Decode input IDs, encode output IDs
4. Page routes: `decodeIdOrThrow` for URL params
5. Frontend types: Use `string` for all ID props

---

## Internationalization (i18n) - ALWAYS APPLY

Website uses next-intl. French default (no prefix), English at `/en`.

### Page Components

```typescript
import { setRequestLocale } from 'next-intl/server';

type PageProps = { params: Promise<{ locale: string }> };

export default async function MyPage({ params }: PageProps) {
  const { locale } = await params;
  setRequestLocale(locale);  // REQUIRED
  return <main>{/* content */}</main>;
}
```

### Translations

**Server component:**
```typescript
import { getTranslations } from 'next-intl/server';
const t = await getTranslations('namespace');
```

**Client component:**
```typescript
'use client';
import { useTranslations } from 'next-intl';
const t = useTranslations('namespace');
```

### Navigation

```typescript
import { Link, useRouter, redirect } from '@/i18n/routing';
// NEVER import from 'next/link' or 'next/navigation' in website
```

### Translation Files

`messages/fr.json` and `messages/en.json` must have identical structure.
Use `snake_case` for keys.

---

## Extended References (Read When Relevant)

When working on these topics, **read the corresponding file** for detailed patterns:

| Topic | File to Read |
|-------|--------------|
| Schema, migrations, repository pattern | `.claude/skills/junea-database/SKILL.md` |
| Auth, sessions, protected routes | `.claude/skills/junea-auth/SKILL.md` |
| PostHog, event tracking | `.claude/skills/junea-analytics/SKILL.md` |
| Components, data fetching, forms, UI patterns | `.claude/skills/junea-patterns/SKILL.md` |
| Coolify, Docker, PPR, deployment | `.claude/skills/junea-deploy/SKILL.md` |
| Cagnotte, W-HA payments, contributions | `.claude/skills/junea-cagnotte/SKILL.md` |

These files contain detailed implementation patterns. Read them before implementing features in those domains.

---

## Quick References

### Folder Structure

```
services/website/
├── app/
│   ├── [locale]/          ← Pages with i18n
│   │   └── {page}/
│   │       └── _components/
│   ├── api/               ← API routes
│   └── actions/           ← Server actions
└── src/
    └── components/        ← Shared components
```

### Design Tokens (use ONLY these)

**Colors:** `cream-50`, `cream-100`, `neutral-400`-`900`, `black`, `white`
**Shadows:** `shadow-xxsmall` through `shadow-xxlarge`
**Icons:** Material Symbols only (`material-symbols-outlined`)
**Font:** Satoshi

### Critical Rules

- Max 150 lines per component
- Never use `index.tsx`
- Icon buttons must have `title`
- Never rebuild during dev (`bun lint` instead)
- Fix all lint warnings before committing
- NEVER write standalone test files — test through the actual app
- NEVER pipe commands through head/sed/cut/etc — run plain `bun lint` or `bun tsc --noEmit`
- NEVER manually modify database records
- NEVER use git stash, git reset, git checkout, or any destructive git commands
