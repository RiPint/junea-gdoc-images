# i18n Quick Reference 🌍

Quick reference guide for using internationalization in the Junea website.

## Import Cheat Sheet

```typescript
// ✅ Server Components (async)
import { getTranslations } from 'next-intl/server';

async function MyServerComponent() {
  const t = await getTranslations('common');
  return <div>{t('welcome')}</div>;
}

// ✅ Client Components
'use client';
import { useTranslations } from 'next-intl';

function MyClientComponent() {
  const t = useTranslations('common');
  return <div>{t('welcome')}</div>;
}

// ✅ Navigation (ALWAYS use these, never next/navigation)
import { Link, redirect, useRouter } from '@/i18n/routing';

// ✅ Locale Info
import { useLocale } from 'next-intl';
const locale = useLocale(); // 'fr' or 'en'
```

## Navigation Examples

```typescript
// Links
<Link href="/dashboard">Dashboard</Link>
<Link href="/profile">Profile</Link>

// Server-side redirects
redirect('/login');
redirect({ pathname: '/dashboard', query: { tab: 'settings' } });

// Client-side navigation
const router = useRouter();
router.push('/dashboard');
router.replace('/login');
router.back();
```

## URL Examples

| Code | French URL | English URL |
|------|------------|-------------|
| `/` | `/` | `/en` |
| `/about` | `/about` | `/en/about` |
| `/dashboard` | `/dashboard` | `/en/dashboard` |
| `/profile` | `/profile` | `/en/profile` |

## Common Mistakes to Avoid

### ❌ DON'T

```typescript
// DON'T import from next/navigation
import { Link } from 'next/link';
import { redirect } from 'next/navigation';
import { useRouter } from 'next/navigation';

// DON'T use useTranslations in server components
async function ServerComponent() {
  const t = useTranslations('common'); // ❌ ERROR
}

// DON'T hardcode text
<button>Sign Out</button> // ❌ Not translated
```

### ✅ DO

```typescript
// DO import from @/i18n/routing
import { Link, redirect, useRouter } from '@/i18n/routing';

// DO use getTranslations in server components
async function ServerComponent() {
  const t = await getTranslations('common'); // ✅ Correct
}

// DO use translations
const t = await getTranslations('auth');
<button>{t('signOut')}</button> // ✅ Translated
```

## Adding New Pages

Create pages inside `app/[locale]/`:

```
app/[locale]/
├── page.tsx              → / and /en
├── about/
│   └── page.tsx         → /about and /en/about
└── dashboard/
    └── page.tsx         → /dashboard and /en/dashboard
```

Each page automatically works in both languages!

## Metadata Example

```typescript
import { getTranslations } from 'next-intl/server';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'metadata' });
  
  return {
    title: t('title'),
    description: t('description'),
  };
}
```

## Locale Switcher

```typescript
import { LocaleSwitcher } from '@/components/locale-switcher/locale-switcher';

// Use anywhere in your app
<LocaleSwitcher />
```

## Translation File Structure

```json
// messages/fr.json and messages/en.json
{
  "common": {
    "welcome": "Bienvenue" | "Welcome",
    "save": "Enregistrer" | "Save"
  },
  "navigation": {
    "home": "Accueil" | "Home",
    "about": "À propos" | "About"
  },
  "auth": {
    "signIn": "Se connecter" | "Sign In",
    "signOut": "Se déconnecter" | "Sign Out"
  }
}
```

Usage: `t('key')` or `t('nested.key')`

## Testing Both Locales

1. Visit http://localhost:3000 (French)
2. Visit http://localhost:3000/en (English)
3. Use the `LocaleSwitcher` component to toggle

## Need Help?

- Full documentation: `I18N_SETUP.md`
- Technical details: `src/i18n/README.md`
- Agent guidelines: `AGENTS.md` (Internationalization section)

