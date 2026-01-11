---
name: junea-frontend
description: "Use when creating components, styling with Tailwind, or following frontend conventions. Triggers on: component, design, color, shadow, typography, icon, styling, tailwind, structure, naming, folder, _components, Material Symbols."
---

# Junea Frontend Guidelines

## Tech Stack

- React 19, Next.js 16, TypeScript
- Shadcn UI + Tailwind CSS
- Material Symbols (icons)
- No framer-motion (use native Tailwind)

## Code Style

- Functional/declarative patterns (no classes)
- Use `function` keyword for pure functions
- Descriptive variable names (`isLoading`, `hasError`)
- Types over interfaces; avoid enums (use maps)

## Component Organization

### Folder Structure

**services/website (with i18n):**
```
app/
├── [locale]/
│   ├── page.tsx
│   └── dashboard/
│       ├── page.tsx
│       └── _components/
│           └── stats-card/
│               └── stats-card.tsx
├── api/
│   └── budget/
│       └── route.ts
└── actions/
    └── auth.ts
src/
└── components/
    └── navigation-bar/
        └── navigation-bar.tsx
```

**services/admin-website (no i18n):**
- Same but pages directly under `app/` (no `[locale]`)

### Rules

- `/app` and `/src` are siblings at root level
- Shared components: `src/components/`
- Page-specific: `app/[locale]/{page}/_components/`
- API routes: Always under `app/api/`
- **NEVER use `index.tsx`**
- Use lowercase-with-dashes for files/folders

## Component Size Limits

- Max 150 lines per component
- Comments like `{/* Header */}` = create separate component
- Large conditionals = split into separate components
- One responsibility per component

## README Requirements

Every component folder MUST have `README.md`:

```markdown
# ComponentName

Brief description.

## Props/Interface

Key props.

## Usage

Example.

## Implementation Notes

Technical details.
```

## Navigation

**With i18n (services/website):**
```typescript
import { Link, useRouter, redirect } from '@/i18n/routing';
// NEVER import from 'next/link' or 'next/navigation'
```

**Without i18n (services/admin-website):**
```typescript
import { useRouter } from 'next/navigation';
import Link from 'next/link';
```

---

# Design System

## Colors (ONLY these allowed)

| Class | Hex | Usage |
|-------|-----|-------|
| `cream-50` | #FFFCF5 | Page background |
| `cream-100` | #F6F2E9 | Card backgrounds |
| `neutral-400` | #7E7C77 | Muted text, borders |
| `neutral-500` | #58544C | Secondary text |
| `neutral-600` | #444444 | Body text |
| `neutral-700` | #2A2825 | Dark text |
| `neutral-800` | #222222 | Headings |
| `neutral-900` | #1D1D1B | Logo, emphasis |
| `black` | #000000 | Primary text |
| `white` | #FFFFFF | Backgrounds |

**Semantic tokens:**
- `text`, `background`, `foreground`, `border`, `accent`

**FORBIDDEN:**
- `bg-slate-*`, `bg-gray-*`, `bg-zinc-*`
- Arbitrary colors `bg-[#123456]`

## Shadows (ONLY these allowed)

| Class | Usage |
|-------|-------|
| `shadow-xxsmall` | Subtle elevation |
| `shadow-xsmall` | Buttons, small cards |
| `shadow-small` | Cards |
| `shadow-medium` | Modals, dropdowns |
| `shadow-large` | Dialogs |
| `shadow-xlarge` | Popovers |
| `shadow-xxlarge` | Large overlays |

**FORBIDDEN:** `shadow-sm`, `shadow-md`, `shadow-lg`

## Typography

- Font: Satoshi (headings + body)
- Use `font-heading` for headings
- Use `font-sans` for body
- Headings auto-styled via `globals.css`

## Icons (Material Symbols ONLY)

```tsx
<span className="material-symbols-outlined">home</span>
<span className="material-symbols-rounded">settings</span>
<span className="material-symbols-sharp">favorite</span>
```

**FORBIDDEN:** Lucide, Heroicons, other libraries

## Icon Button Accessibility

ALL icon buttons MUST have `title`:

```tsx
// CORRECT
<button title="Copy SMILES string">
  <span className="material-symbols-outlined">content_copy</span>
</button>

// WRONG - No title
<button>
  <span className="material-symbols-outlined">content_copy</span>
</button>
```

---

# Performance & Quality

## 'use client' Guidelines

- Minimize `'use client'`, `useEffect`, `setState`
- Favor React Server Components
- Use only for Web API access in small components

## Lint Standards

- Fix ALL warnings AND errors
- Run `bun lint` after changes
- Run `bun run tsc` after changes
- Correct dependency arrays in hooks
- No unused variables/imports

## Critical Rules

- **NEVER rebuild during dev** - use `bun lint`, `bun test`
- **NEVER add optional params** for requested features
- **NEVER create useless callbacks**
- **NEVER create useless wrapper components**
- When moving files: DELETE original, UPDATE imports
