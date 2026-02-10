---
name: junea-cagnotte
description: "Use when working on the cagnotte (wedding money pot) feature: contribution flow, gift list, W-HA payments, pot builder, public contribution page. Triggers on: cagnotte, pot, contribution, gift list, money pot, W-HA, payment, cash-in, cash-out, wallet."
---

# Cagnotte (Wedding Money Pot)

The cagnotte lets wedding couples collect money from guests. Two modes:
- **Participation libre** (`free`) — guests choose any amount
- **Liste de cadeau** (`gift_list`) — guests contribute to specific items
- **Both** (`both`) — both modes enabled

Payment processing uses **W-HA API-Money** (French EMI, Orange Group subsidiary).

---

## Architecture Overview

```
Builder UI (authenticated)     Public Page (no auth)        Payment Provider
/cagnotte                      /c/[token]                   W-HA API-Money
     |                              |                            |
     v                              v                            |
Server Actions              API Routes                           |
app/actions/cagnotte.ts     /api/cagnotte/[token]/*              |
     |                              |                            |
     v                              v                            v
Database Layer              W-HA Service Layer            Webhook + Callback
shared/database/            src/lib/wha/*                 /api/webhooks/wha
```

---

## Database Schema

### Tables

| Table | File | Purpose |
|-------|------|---------|
| `pots` | `shared/database/src/schemas/pots.ts` | Main pot config per wedding |
| `pot_items` | `shared/database/src/schemas/pot-items.ts` | Gift list items |
| `pot_contributions` | `shared/database/src/schemas/pot-contributions.ts` | Guest contributions |

### `pots` key columns

```
mode           varchar  "free" | "gift_list" | "both"
theme          varchar  "elegant" | "dolce_vita" | "romantique" | "boheme"
coverImage     text
isPublished    boolean
goal           float
whaAccountId   varchar  W-HA account ref (AS-XXX)
whaWalletId    varchar  W-HA wallet ref (WE-XXX)
whaBankAccountId varchar  Linked IBAN ref (BA-XXX)
kycStatus      varchar  "pending" | "submitted" | "verified" | "rejected"
```

### `pot_items` (gift list)

```
potId          FK -> pots.id
title          text
description    text (nullable)
targetAmount   float
imageUrl       text (nullable)
sortOrder      integer
deletedAt      timestamp (soft delete)
```

### `pot_contributions`

```
potId              FK -> pots.id
potItemId          FK -> pot_items.id (nullable)
contributorName    varchar(255)
contributorEmail   varchar(255)
amount             float
message            text (nullable)
whaTransactionId   varchar(255)
paymentStatus      varchar  "pending" | "processing" | "completed" | "failed" | "refunded"
paidAt             timestamp (nullable)
```

### Status State Machine

```
pending -> processing -> completed -> refunded
                      -> failed
```

Only these transitions are allowed. Enforced in both callback and webhook handlers.

### Repositories

| File | Key functions |
|------|---------------|
| `repositories/pots.ts` | `findPotByWedding`, `findPotByWeddingFull` (with items + stats) |
| `repositories/pot-items.ts` | `findPotItemsByPot`, `createPotItem`, `updatePotItem`, `softDeletePotItem`, `reorderPotItems` |
| `repositories/pot-contributions.ts` | `findContributionsByPot`, `createContribution`, `updateContributionStatus`, `updateContributionTransactionId`, `getContributionStats` |

### ID Transforms

```typescript
import { transformPotForResponse, transformPotItemForResponse, transformContributionForResponse } from "@junea/database";
```

These encode `id`, `potId`, `weddingId`, `potItemId` etc. Use at server action / API response boundaries.

---

## W-HA Payment Integration

### Files

| File | Purpose |
|------|---------|
| `src/lib/wha/wha-client.ts` | HTTP client with HMAC-SHA256 auth |
| `src/lib/wha/wha-service.ts` | Business operations (accounts, wallets, cash-in/out) |
| `src/lib/wha/wha-types.ts` | API request/response types |
| `src/lib/wha/commission.ts` | Fee calculation |

### Environment Variables

```env
WHA_API_URL=https://test-emoney-services.w-ha.com
WHA_API_ACCESS_KEY=        # HMAC access key
WHA_API_SECRET_KEY=        # HMAC secret key
WHA_FEES_WALLET_ID=        # Wallet receiving Junea fees
```

### HMAC Authentication

Every API call is signed with HMAC-SHA256:
```
payload = METHOD\nPATH\nTIMESTAMP\nBODY
signature = HMAC-SHA256(secret_key, payload)
```

Headers: `X-Access-Key`, `X-Timestamp`, `X-Signature`.

### Webhook Signature Verification

Uses `crypto.timingSafeEqual` to prevent timing attacks. Rejects empty signatures and empty secret keys.

```typescript
import { verifyWebhookSignature } from "@/lib/wha/wha-client";
// Returns false if signature or secret key is empty
verifyWebhookSignature(bodyText, signatureHeader);
```

### Service Functions

```typescript
import {
  createCoupleAccount,  // Create W-HA account for couple
  createPotWallet,      // Create wallet on account
  initiateCashIn,       // Start payment (returns paymentPageUrl)
  confirmCashIn,        // Verify transaction status
  linkBankAccount,      // Link couple's IBAN
  initiateCashOut,      // Withdraw to couple's bank
  getWalletBalance,     // Check wallet balance
} from "@/lib/wha/wha-service";
```

### Fee Calculation

W-HA: 0.16 EUR fixed + 1.7% per transaction. Junea: 0.5% margin.

```typescript
import { calculateFeesIncluded, calculateFeesOnTop } from "@/lib/wha/commission";

// Fees included in amount (guest pays X, couple gets less)
calculateFeesIncluded(100);
// { totalAmount: 100, netAmount: 97.64, whaFee: 1.86, juneaFee: 0.50, totalFees: 2.36 }

// Fees on top (couple gets full amount, guest pays more)
calculateFeesOnTop(100);
// { totalAmount: 102.36, netAmount: 100, ... }
```

---

## Payment Flow

### 1. Couple Setup (authenticated)

```
setupPaymentAccount() -> createCoupleAccount() -> createPotWallet()
                         Stores whaAccountId + whaWalletId on pot

linkBankAccountAction() -> whaLinkBankAccount()
                           Stores whaBankAccountId on pot

publishCagnotte() -> requires whaWalletId, sets isPublished=true
```

### 2. Guest Contribution (unauthenticated)

```
POST /api/cagnotte/[token]/contribute
  1. Decode token -> weddingId
  2. Validate: amount (1-50000 EUR, finite), strings (length limits)
  3. If potItemId provided, verify item belongs to this pot
  4. Calculate fees (server-side only)
  5. Create contribution record (status: pending)
  6. Call initiateCashIn() -> get paymentPageUrl
  7. Update status to "processing", store whaTransactionId
  8. Return { paymentPageUrl } to redirect guest

Guest completes payment on W-HA hosted page...

GET /api/cagnotte/callback?contributionId=ENCODED&token=TOKEN&transactionId=TXN
  1. Decode contributionId (Sqids)
  2. Look up contribution, check status allows transition
  3. Verify transaction with confirmCashIn(transactionId)
  4. Update status to completed/failed
  5. Redirect to /c/[token]/merci or /c/[token]/erreur

POST /api/webhooks/wha (async, signed)
  1. Verify HMAC signature (timing-safe)
  2. Look up contribution by whaTransactionId
  3. Check state machine allows transition
  4. Update status
```

### 3. Couple Withdrawal (authenticated)

```
initiateCashOutAction(amount)
  1. Validate amount > 0, finite
  2. Check wallet balance >= amount
  3. Call whaInitiateCashOut()
```

---

## Server Actions

All in `app/actions/cagnotte.ts`. All authenticated actions use `getWeddingId()` / `getOrCreateWeddingId()`.

| Action | Auth | Purpose |
|--------|------|---------|
| `getCagnotteConfig()` | `getWeddingId` | Load pot + items + stats |
| `saveCagnotteConfig(input)` | `getOrCreateWeddingId` | Upsert pot settings (auto-save) |
| `publishCagnotte()` | `getWeddingId` | Publish (requires wallet) |
| `getCagnotteShareToken()` | `getWeddingId` | Encoded wedding ID for public URL |
| `addGiftItem(input)` | `getWeddingId` | Create gift item on user's pot |
| `updateGiftItem(id, input)` | `getWeddingId` | Update item (verifies ownership) |
| `deleteGiftItem(id)` | `getWeddingId` | Soft delete (verifies ownership) |
| `reorderGiftItems(ids)` | `getWeddingId` | Reorder (verifies all items belong to pot) |
| `getCagnotteContributions()` | `getWeddingId` | List contributions |
| `getCagnotteStats()` | `getWeddingId` | Total amount, count, % of goal |
| `setupPaymentAccount(input)` | `getWeddingId` | Create W-HA account + wallet |
| `getPaymentAccountStatus()` | `getWeddingId` | KYC + account status |
| `linkBankAccountAction(iban, bic)` | `getWeddingId` | Link couple's IBAN |
| `initiateCashOutAction(amount)` | `getWeddingId` | Withdraw (checks balance) |

### Input Validation Rules

| Field | Validation |
|-------|-----------|
| `mode` | Must be `"free"`, `"gift_list"`, or `"both"` (defaults to `"free"`) |
| `theme` | Must be `"elegant"`, `"dolce_vita"`, `"romantique"`, or `"boheme"` (defaults to `"elegant"`) |
| `title` | String, max 200 chars |
| `description` | String, max 5000 chars |
| `objective` | String, max 500 chars (nullable) |
| `goal` | Finite number >= 0 |
| `contributorName` | String, max 100 chars |
| `contributorEmail` | String, max 254 chars |
| `amount` (contribution) | Finite number, 1-50000 EUR, rounded to 2 decimals |
| `message` | String, max 2000 chars (nullable) |
| `targetAmount` (gift item) | Finite number, 0-100000 |

---

## API Routes

| Route | Method | Auth | Purpose |
|-------|--------|------|---------|
| `/api/cagnotte/[token]` | GET | None | Public pot data (title, items, progress) |
| `/api/cagnotte/[token]/contribute` | POST | None | Initiate contribution + payment |
| `/api/cagnotte/callback` | GET | None | W-HA payment redirect (verifies with W-HA) |
| `/api/webhooks/wha` | POST | HMAC | W-HA async webhook |

The `[token]` is an encoded wedding ID (`encodeId(weddingId)`).

---

## Builder UI

Located in `app/[locale]/(app)/cagnotte/`. Follows the RSVP builder pattern.

### Components

| File | Purpose |
|------|---------|
| `cagnotte-builder.tsx` | Main builder: 3 tabs (customize/share/contributions), state, auto-save |
| `cagnotte-customize-panel.tsx` | Right panel (314px): cover image, theme cards, mode toggle |
| `cagnotte-main-view.tsx` | Center: stats banner, title/description/goal inputs, gift list |
| `gift-list-editor.tsx` | Add/edit/delete/reorder gift items |
| `gift-item-card.tsx` | Single item with progress bar, inline editing |
| `cagnotte-contributions-view.tsx` | Contributions tab: table with status badges + stats |
| `cagnotte-share-view.tsx` | Share tab: link, QR code, publish button |
| `payment-setup-section.tsx` | KYC setup, bank linking, withdrawal |
| `cagnotte-types.ts` | `CagnotteConfig`, `GiftItem`, `Contribution`, `CagnotteStats` |
| `cagnotte-themes.ts` | 4 theme configs for theme cards |

### Auto-Save Pattern

```typescript
const handleConfigChange = useCallback(async (newConfig: CagnotteConfig) => {
  setConfig(newConfig);           // Optimistic UI update
  setIsSaving(true);
  try {
    await saveCagnotteConfig({...}); // Fire-and-forget server action
  } finally {
    setIsSaving(false);
  }
}, []);
```

---

## Public Contribution Pages

Located in `app/[locale]/(public)/c/[token]/`. No authentication required.

| Route | Purpose |
|-------|---------|
| `/c/[token]` | Main contribution page (hero, progress, gift list, form) |
| `/c/[token]/merci` | Thank you page after successful payment |
| `/c/[token]/erreur` | Error page after failed payment |

### Components

| File | Purpose |
|------|---------|
| `cagnotte-public-display.tsx` | Hero + progress bar + gift list + contribution form |
| `contribution-form.tsx` | Name, email, amount presets (25/50/100/150/custom), message |
| `gift-list-public.tsx` | Card grid of selectable gift items |

### Public Page Data Flow

```typescript
// page.tsx (server component)
const weddingId = decodeId(token);
const response = await fetch(`${baseUrl}/api/cagnotte/${token}`);
const potData = await response.json();
// Encode item IDs before passing to client components
const items = potData.items.map(item => ({ ...item, id: encodeId(item.id) }));
```

---

## Integration Points

### Dashboard Widget

`app/[locale]/(app)/_components/cagnotte-section/cagnotte-section.tsx`

Uses `getCagnotteStats()` and `getCagnotteContributions()` server actions. Shows empty state when no pot exists.

### Wedding Site Gift Section

`app/[locale]/(public)/wedding/[slug]/_components/sections/gift-section.tsx`

Receives `cagnotteToken` prop. When present, renders a link to `/c/[token]`.

`wedding-site-display.tsx` passes `cagnotteToken` from the page which fetches pot data and generates the token if the pot is published.

### Sidebar Navigation

`src/components/layout/sidebar/sidebar.tsx` has `/cagnotte` route (previously `/registry`). Maps to `navigation.registry` i18n key which shows "Cagnotte" in French.

---

## i18n

Keys in `messages/fr.json` and `messages/en.json` under the `cagnotte` namespace:

```
cagnotte.title
cagnotte.builder.tabs.customize / share / contributions
cagnotte.builder.description / saving
cagnotte.customize.* (cover_image, theme, mode, mode_options)
cagnotte.main.* (goal, stats, gift_list)
cagnotte.share.* (link_label, copy, qr_title, publish)
cagnotte.contributions.* (table headers, status badges, stats)
cagnotte.public.* (contribute_button, amount_label, presets)
cagnotte.thank_you.* / error.*
cagnotte.dashboard.* (widget labels)
```

---

## Security Checklist

When modifying the cagnotte feature, verify:

- [ ] All server actions call `getWeddingId()` before operating on data
- [ ] Gift item mutations verify the item belongs to the user's pot
- [ ] Contribution amounts are validated: `1 <= amount <= 50000`, `Number.isFinite()`
- [ ] `netAmount > 0` after fee calculation (reject amounts too small for fees)
- [ ] `potItemId` in contributions is verified to belong to the target pot
- [ ] Publishing requires `whaWalletId` to be set
- [ ] Cash-out validates `amount > 0` and checks wallet balance
- [ ] Callback verifies transaction with W-HA before updating status
- [ ] Webhook uses timing-safe HMAC verification, rejects empty signatures
- [ ] Status transitions follow the state machine (no replaying completed/refunded)
- [ ] All IDs crossing boundaries are encoded with `encodeId()` / decoded with `decodeId()`
- [ ] String inputs have length limits enforced server-side
- [ ] `mode` and `theme` validated against allowlists
- [ ] Error logs use `error.message`, not full error objects

---

## File Map

```
shared/database/
  src/schemas/pots.ts              # Pot schema (extended with cagnotte fields)
  src/schemas/pot-items.ts         # Gift list items
  src/schemas/pot-contributions.ts # Guest contributions
  src/repositories/pots.ts         # findPotByWedding, findPotByWeddingFull
  src/repositories/pot-items.ts    # CRUD + reorder
  src/repositories/pot-contributions.ts  # CRUD + stats + transaction ID
  src/id-transform.ts              # transformPotForResponse, etc.
  migrations/0014_add-cagnotte-tables.sql

services/website/
  src/lib/wha/
    wha-client.ts                  # HMAC-authenticated HTTP client
    wha-service.ts                 # Business operations
    wha-types.ts                   # API types
    commission.ts                  # Fee calculation

  app/actions/cagnotte.ts          # 14 server actions

  app/api/
    cagnotte/[token]/route.ts      # Public GET (pot data)
    cagnotte/[token]/contribute/route.ts  # Public POST (initiate payment)
    cagnotte/callback/route.ts     # Payment callback (redirect)
    webhooks/wha/route.ts          # Async webhook

  app/[locale]/(app)/cagnotte/
    page.tsx                       # Builder page route
    _components/
      cagnotte-builder.tsx         # Main builder (tabs, state, auto-save)
      cagnotte-customize-panel.tsx # Right panel (theme, cover, mode)
      cagnotte-main-view.tsx       # Center content (info + gift list)
      gift-list-editor.tsx         # Gift item management
      gift-item-card.tsx           # Single gift item card
      cagnotte-contributions-view.tsx  # Contributions table
      cagnotte-share-view.tsx      # Share link + QR + publish
      payment-setup-section.tsx    # KYC + bank + withdrawal
      cagnotte-types.ts            # TypeScript types
      cagnotte-themes.ts           # Theme configurations

  app/[locale]/(public)/c/[token]/
    page.tsx                       # Public contribution page
    merci/page.tsx                 # Thank you page
    erreur/page.tsx                # Error page
    _components/
      cagnotte-public-display.tsx  # Hero + progress + items
      contribution-form.tsx        # Guest contribution form
      gift-list-public.tsx         # Selectable gift items grid
```
