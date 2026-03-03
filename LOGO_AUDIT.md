# Logo Audit

## Assets

All 4 logo variants saved to `services/website/public/logos/`:

| File | Description |
|------|-------------|
| `full_logo_black.svg` | Logo mark + "JUNEA" text (dark, `#1D1D1B`) |
| `full_logo_white.svg` | Logo mark + "JUNEA" text (cream, `#FFFED8`) |
| `logo_black.svg` | Logo mark only (black) |
| `logo_white.svg` | Logo mark only (cream, `#FFFEDE`) |

## Updated (using `full_logo_black.svg`)

| Location | File | Notes |
|----------|------|-------|
| Landing navbar | `services/website/app/[locale]/(public)/landing/_components/landing-navbar.tsx` | Replaced inline SVG + "UNEA" text with `<Image>` |
| App sidebar | `services/website/src/components/layout/sidebar/sidebar.tsx` | Replaced inline SVG + "UNEA" text with `<Image>` |

## Other logo occurrences (NOT yet replaced)

### 1. Landing footer

- **File:** `services/website/app/[locale]/(public)/landing/_components/landing-footer.tsx`
- **Lines:** 39-68
- **Type:** Inline SVG (old logo mark) + `<span>JUNEA</span>`
- **Context:** Footer of the public landing page, centered above navigation links
- **Current:** Uses the old small inline SVG mark (22x30, `#2A2825`) alongside text "JUNEA"

### 2. Wedding site footer

- **File:** `services/website/app/[locale]/(public)/wedding/[slug]/_components/sections/footer-section.tsx`
- **Lines:** 25-35
- **Type:** Inline SVG (simplified rectangle shape)
- **Context:** "Powered by" credits section in wedding site footer
- **Current:** Uses a simplified rectangle SVG (`M5.5 0H21V29H5.5C2.46243...`) with theme-dynamic fill color. This is NOT the actual Junea logo — it's a simplified shape. Text next to it comes from `config.text` (not "Junea").

### 3. Admin sidebar

- **File:** `services/admin-website/src/components/layout/sidebar.tsx`
- **Lines:** 48-60
- **Type:** Text badge ("J" letter in a dark rounded box) + "Junea" text + "ADMIN" subtitle
- **Context:** Admin dashboard sidebar header
- **Current:** No SVG logo — uses a `<span>J</span>` inside a `bg-slate-900` box as a simplified logo treatment.

### 4. Wedding site navbar

- **File:** `services/website/app/[locale]/(public)/wedding/[slug]/_components/sections/navbar-section.tsx`
- **Lines:** 23-31
- **Type:** Dynamic text (not a logo image)
- **Context:** Wedding site navigation bar
- **Current:** Uses `config.logoText` (default "Y&L") — this is user-customizable per wedding site, not a Junea branding element. Likely should NOT be replaced.
