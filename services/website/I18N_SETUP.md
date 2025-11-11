# Internationalization Setup Complete ✅

The website now has full internationalization support with French (default) and English.

## 🎯 What Was Implemented

### 1. Core Configuration
- ✅ Installed `next-intl` package
- ✅ Created i18n configuration (`src/i18n/`)
- ✅ Set up middleware for automatic locale detection
- ✅ Updated Next.js config with next-intl plugin

### 2. Routing Structure
- ✅ Restructured app router with `[locale]` directory
- ✅ French has **no prefix** in URLs (e.g., `/about`)
- ✅ English uses `/en` prefix (e.g., `/en/about`)
- ✅ Locale-aware navigation utilities

### 3. Translation Files
- ✅ Created `messages/fr.json` (French translations)
- ✅ Created `messages/en.json` (English translations)
- ✅ Organized with namespaces: `common`, `navigation`, `auth`, `metadata`

### 4. Components
- ✅ `LocaleSwitcher` component for language switching
- ✅ Updated layouts for locale support
- ✅ Integrated with existing AuthKit and PostHog setup

### 5. Documentation
- ✅ Updated `AGENTS.md` with comprehensive i18n guide
- ✅ Created README in `src/i18n/` directory
- ✅ Added component documentation

## 📁 File Structure

```
services/website/
├── app/
│   ├── [locale]/              ← All localized routes
│   │   ├── layout.tsx         ← Locale-specific layout
│   │   └── page.tsx           ← Homepage
│   ├── layout.tsx             ← Root layout (minimal)
│   ├── login/                 ← Auth routes (outside locale)
│   ├── callback/
│   └── actions/
├── src/
│   ├── i18n/
│   │   ├── config.ts          ← Locale definitions
│   │   ├── routing.ts         ← Navigation utilities
│   │   └── request.ts         ← Server-side setup
│   └── components/
│       └── locale-switcher/   ← Language switcher component
├── messages/
│   ├── fr.json                ← French translations
│   └── en.json                ← English translations
└── middleware.ts              ← Locale detection
```

## 🚀 Quick Start

### Using Translations in Components

**Server Component:**
```typescript
import { useTranslations } from 'next-intl';

export default function MyPage() {
  const t = useTranslations('common');
  return <h1>{t('welcome')}</h1>;
}
```

**Client Component:**
```typescript
'use client';
import { useTranslations } from 'next-intl';

export function MyButton() {
  const t = useTranslations('common');
  return <button>{t('save')}</button>;
}
```

### Navigation

**⚠️ IMPORTANT**: Always use `@/i18n/routing`, never `next/navigation`:

```typescript
import { Link, redirect, useRouter } from '@/i18n/routing';

// Links
<Link href="/dashboard">Dashboard</Link>

// Redirects (server)
redirect('/login');

// Navigation (client)
const router = useRouter();
router.push('/profile');
```

### Adding the Locale Switcher

```typescript
import { LocaleSwitcher } from '@/components/locale-switcher/locale-switcher';

export function Header() {
  return (
    <header>
      <LocaleSwitcher />
    </header>
  );
}
```

## 🌐 URL Structure

| Path | Language | Description |
|------|----------|-------------|
| `/` | French | Homepage (default) |
| `/about` | French | About page |
| `/dashboard` | French | Dashboard |
| `/en` | English | English homepage |
| `/en/about` | English | English about page |
| `/en/dashboard` | English | English dashboard |

## 📝 Adding New Translations

1. Open `messages/fr.json` and `messages/en.json`
2. Add your translation keys to both files:

```json
// messages/fr.json
{
  "myFeature": {
    "title": "Mon Titre",
    "description": "Ma description"
  }
}

// messages/en.json
{
  "myFeature": {
    "title": "My Title",
    "description": "My description"
  }
}
```

3. Use in components:

```typescript
const t = useTranslations('myFeature');
t('title'); // "Mon Titre" or "My Title" based on locale
```

## ✅ Verification

Run these commands to verify everything works:

```bash
# Type checking
pnpm --filter @junea/website lint:types

# Full lint
pnpm --filter @junea/website lint

# Start dev server
pnpm --filter @junea/website dev
```

Then visit:
- http://localhost:3000 (French - default)
- http://localhost:3000/en (English)

## 🎓 Best Practices

1. **Always use `@/i18n/routing`** for navigation (Link, redirect, useRouter)
2. **Organize translations** by feature/domain using namespaces
3. **Test both locales** when adding new features
4. **Keep translations in sync** - update both fr.json and en.json together
5. **Use snake_case** for multi-word translation keys
6. **Prefer server components** - only use 'use client' when necessary

## 🔗 Additional Resources

- [next-intl Documentation](https://next-intl-docs.vercel.app/)
- [Next.js App Router Internationalization](https://nextjs.org/docs/app/building-your-application/routing/internationalization)
- See `AGENTS.md` for the complete i18n section
- See `src/i18n/README.md` for technical details

## 🎉 Ready to Use!

The i18n setup is complete and fully functional. You can now:
- Create new pages in `app/[locale]/` - they'll automatically work in both languages
- Add translations to `messages/*.json` files
- Use the `LocaleSwitcher` component anywhere in your app
- Navigate using locale-aware utilities from `@/i18n/routing`

Happy internationalizing! 🌍

