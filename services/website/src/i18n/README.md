# Internationalization (i18n) Setup

This directory contains the complete internationalization configuration for the website using **next-intl**.

## Structure

```
src/i18n/
├── config.ts     - Locale definitions and names
├── routing.ts    - Routing configuration and navigation utilities
└── request.ts    - Server-side locale resolution
```

## Configuration

### Locales

- **French (fr)**: Default locale, no URL prefix
- **English (en)**: URL prefix `/en`

### URL Examples

- `/` → French homepage
- `/about` → French about page
- `/en` → English homepage
- `/en/about` → English about page

## Usage in Components

### Server Components (Preferred)

```typescript
import { useTranslations } from 'next-intl';

export default function MyPage() {
  const t = useTranslations('common');
  
  return (
    <div>
      <h1>{t('welcome')}</h1>
      <p>{t('description')}</p>
    </div>
  );
}
```

### Client Components

```typescript
'use client';
import { useTranslations } from 'next-intl';

export function MyComponent() {
  const t = useTranslations('navigation');
  
  return <nav>{t('home')}</nav>;
}
```

### Navigation

**IMPORTANT**: Always use navigation utilities from `@/i18n/routing`, not from `next/navigation`:

```typescript
import { Link, redirect, useRouter } from '@/i18n/routing';

// ✅ Correct - locale-aware Link
<Link href="/dashboard">Dashboard</Link>

// ❌ Wrong - Don't use next/link directly
import { Link } from 'next/link'; // DON'T DO THIS

// Server-side redirects
redirect('/profile');

// Client-side navigation
const router = useRouter();
router.push('/settings');
```

## Adding Translations

1. Open both `messages/fr.json` and `messages/en.json`
2. Add your translation keys in both files
3. Use nested structure for organization
4. Keep keys in `snake_case`

Example:

```json
{
  "dashboard": {
    "title": "Tableau de bord",
    "stats": {
      "users": "Utilisateurs",
      "revenue": "Revenus"
    }
  }
}
```

Usage:

```typescript
const t = useTranslations('dashboard');
t('title'); // "Tableau de bord"
t('stats.users'); // "Utilisateurs"
```

## Type Safety

All translation keys are type-checked at compile time. If you reference a key that doesn't exist, TypeScript will show an error.

## Best Practices

1. **Always use `@/i18n/routing` for navigation** - Never use `next/navigation` directly
2. **Organize translations by feature** - Use namespaces like 'auth', 'dashboard', 'common'
3. **Test both locales** - When adding features, verify they work in both French and English
4. **Prefer server components** - Only use client components when necessary
5. **Keep messages concise** - Write clear, contextual translations

