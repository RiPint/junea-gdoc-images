# Locale Issue Debugging

## What Was Fixed

### 1. Middleware Order
Fixed the order of middleware processing:
1. **i18n middleware runs first** - Sets up locale context from URL
2. **Auth middleware runs second** - Checks authentication
3. **Headers merged** - Both sets of headers are preserved

### 2. Cleared Build Cache
Removed `.next` directory to clear any cached locale data.

## Testing Steps

### 1. Restart Dev Server
```bash
pnpm --filter @junea/website dev
```

### 2. Test French (Default - No Prefix)
Visit: `http://localhost:3000`

Expected:
- ✅ URL stays as `/` (no redirect)
- ✅ Content in French ("Bienvenue")
- ✅ "Français" button is highlighted
- ✅ "Se déconnecter" button

### 3. Test English (With /en Prefix)
Visit: `http://localhost:3000/en`

Expected:
- ✅ URL stays as `/en` (no redirect)
- ✅ Content in English ("Welcome")
- ✅ "English" button is highlighted
- ✅ "Sign Out" button

### 4. Test Locale Switching
1. Start on French homepage `/`
2. Click "English" button
3. Should redirect to `/en`
4. Content should change to English

Then:
1. Click "Français" button
2. Should redirect to `/`
3. Content should change to French

## If Issues Persist

### Clear Browser Cache
1. Open DevTools (F12)
2. Right-click refresh button
3. Choose "Empty Cache and Hard Reload"

OR

### Clear Browser Cookies
1. Open DevTools (F12)
2. Application tab > Cookies
3. Delete `NEXT_LOCALE` cookie if present
4. Refresh page

### Check Console
Open browser console and look for:
- Any errors related to i18n
- Check Network tab for locale-related redirects
- Verify the HTML `lang` attribute: `<html lang="en">` or `<html lang="fr">`

## Debugging in Code

Add this to your page to see current locale:

```typescript
import { useLocale } from 'next-intl';

// In client component:
const locale = useLocale();
console.log('Current locale:', locale);
```

Or in server component:

```typescript
import { getLocale } from 'next-intl/server';

// In server component:
const locale = await getLocale();
console.log('Current locale:', locale);
```

## Common Issues

### Issue: URL shows /en but content is French
**Cause**: Middleware not processing locale correctly or cached data  
**Fix**: Hard refresh browser, clear .next directory

### Issue: Clicking locale switcher doesn't change content
**Cause**: Client-side navigation not triggering locale change  
**Fix**: Check `LocaleSwitcher` component is using `@/i18n/routing` not `next/navigation`

### Issue: Getting redirected unexpectedly
**Cause**: Middleware might be conflicting with auth or locale detection  
**Fix**: Check middleware logs, verify matcher config excludes auth routes

## Verification Checklist

- [ ] Dev server restarted after cache clear
- [ ] Browser hard refresh performed
- [ ] `/` shows French content
- [ ] `/en` shows English content
- [ ] Locale switcher changes URL
- [ ] Locale switcher changes content
- [ ] Locale switcher highlights correct button
- [ ] Protected routes work in both locales
- [ ] PostHog events work (no 404s for /ingest)

