# Budget System

This document explains how the budget system works in Junea, including budget item creation, payments (versements), and automatic status transitions.

## Overview

The budget system allows users to track wedding expenses with:
- Budget items (prestataires, services, etc.)
- Payments (versements) for each item
- Automatic status tracking based on payment progress
- Summary statistics (total estimated, paid, remaining)

---

## Data Model

### Budget Item

| Field | Type | Description |
|-------|------|-------------|
| `id` | number | Primary key |
| `weddingId` | number | Reference to wedding |
| `title` | string | Item name (e.g., "Photographe") |
| `vendor` | string? | Vendor/provider name |
| `estimatedAmount` | number? | Total expected cost (montant) |
| `depositAmount` | number? | Deposit threshold (acompte) |
| `status` | enum | Current payment status |
| `notes` | string? | Additional notes |
| `dueDate` | Date? | Payment due date |

### Payment (Versement)

| Field | Type | Description |
|-------|------|-------------|
| `id` | number | Primary key |
| `budgetItemId` | number | Reference to budget item |
| `amount` | number | Payment amount |
| `paidAt` | Date | Payment date |
| `method` | string? | Payment method (card, transfer, check, cash) |
| `reference` | string? | Transaction reference |
| `notes` | string? | Payment notes |

---

## Status Values

| Status | French Label | Description |
|--------|--------------|-------------|
| `pending` | Devis en attente | No amount set - waiting for quote |
| `to_pay` | A regler | Amount set but no payments made |
| `deposit_paid` | Acompte verse | Partial payment made |
| `paid` | Paye | Fully paid (totalPaid >= estimatedAmount) |

---

## Budget Item Creation

When creating a new budget item, the **default status** is determined automatically based on whether an amount is set:

```
┌─────────────────────────────────────────────────────────────┐
│                    CREATE BUDGET ITEM                        │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  Is estimatedAmount set and > 0?                            │
│                                                              │
│     NO  ──────────►  status = "pending"                     │
│                      (Devis en attente)                      │
│                                                              │
│     YES ──────────►  status = "to_pay"                      │
│                      (A regler)                              │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

### Logic (in `app/actions/budget.ts`)

```typescript
function getDefaultStatus(estimatedAmount?: number): BudgetItemStatus {
  const hasAmount = estimatedAmount !== undefined && estimatedAmount > 0;
  return hasAmount ? "to_pay" : "pending";
}
```

---

## Adding a Payment (Versement)

When a payment is added, the system automatically recalculates the status based on payment progress.

### Flow

```
┌─────────────────────────────────────────────────────────────┐
│                      ADD PAYMENT                             │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  1. Create payment record in database                        │
│                                                              │
│  2. Calculate totalPaid = sum of all payments                │
│                                                              │
│  3. Determine new status:                                    │
│                                                              │
│     ┌─────────────────────────────────────────────────────┐ │
│     │  totalPaid >= estimatedAmount?                       │ │
│     │     YES ──► status = "paid"                          │ │
│     │                                                       │ │
│     │  ELSE IF depositAmount is set:                        │ │
│     │     totalPaid >= depositAmount?                       │ │
│     │        YES ──► status = "deposit_paid"               │ │
│     │        NO  ──► no status change                      │ │
│     │                                                       │ │
│     │  ELSE (no depositAmount set):                         │ │
│     │     totalPaid > 0?                                    │ │
│     │        YES ──► status = "deposit_paid"               │ │
│     │        NO  ──► no status change                      │ │
│     └─────────────────────────────────────────────────────┘ │
│                                                              │
│  4. Update budget item status if changed                     │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

### Status Calculation Logic

```typescript
function calculateNewStatus(
  totalPaid: number,
  totalAmount: number | null,
  depositAmount: number | null
): BudgetItemStatus | null {
  // Fully paid
  if (totalAmount && totalAmount > 0 && totalPaid >= totalAmount) {
    return "paid";
  }

  // No deposit threshold set - any payment triggers "deposit_paid"
  if (!depositAmount || depositAmount <= 0) {
    if (totalPaid > 0) {
      return "deposit_paid";
    }
    return null;
  }

  // Deposit threshold reached
  if (totalPaid >= depositAmount) {
    return "deposit_paid";
  }

  // Below deposit threshold - no status change
  return null;
}
```

---

## Status Transition Matrix

| Current Status | Event | Condition | New Status |
|----------------|-------|-----------|------------|
| `pending` | Set amount | estimatedAmount > 0 | `to_pay` |
| `pending` | Add payment | totalPaid > 0, no deposit set | `deposit_paid` |
| `to_pay` | Add payment | totalPaid >= depositAmount | `deposit_paid` |
| `to_pay` | Add payment | totalPaid >= estimatedAmount | `paid` |
| `deposit_paid` | Add payment | totalPaid >= estimatedAmount | `paid` |
| `deposit_paid` | Delete payment | totalPaid < depositAmount | No change* |
| `paid` | Delete payment | totalPaid < estimatedAmount | `deposit_paid` |
| Any | Manual change | User selects new status | Selected status |

*Note: Deleting a payment recalculates status using the same logic as adding.

---

## Visual Status Flow

```
                                    ┌─────────────┐
                                    │   pending   │
                                    │  (no quote) │
                                    └──────┬──────┘
                                           │
                                    Set estimatedAmount
                                           │
                                           ▼
                                    ┌─────────────┐
                          ┌─────────│   to_pay    │
                          │         │  (quote set)│
                          │         └──────┬──────┘
                          │                │
                   Add payment       Add payment
                   (>= total)        (< total)
                          │                │
                          │                ▼
                          │         ┌─────────────┐
                          │         │deposit_paid │
                          │         │  (partial)  │
                          │         └──────┬──────┘
                          │                │
                          │          Add payment
                          │          (>= total)
                          │                │
                          ▼                ▼
                        ┌─────────────────────┐
                        │        paid         │
                        │   (fully paid)      │
                        └─────────────────────┘
```

---

## Deleting a Payment

When a payment is deleted:

1. The payment is soft-deleted (sets `deletedAt` timestamp)
2. Total paid is recalculated (excluding deleted payment)
3. Status is recalculated using the same `calculateNewStatus` logic
4. Budget item status is updated if the new status differs

This means deleting a payment can cause status to "revert" (e.g., from `paid` back to `deposit_paid`).

---

## Deleting a Budget Item

When a budget item is deleted:

1. All associated payments are soft-deleted first
2. The budget item itself is soft-deleted
3. Both remain in database with `deletedAt` set (for recovery/auditing)

---

## Progress Calculation

The progress percentage shown in the UI is calculated as:

```typescript
const percentage = totalAmount > 0
  ? Math.min(100, (totalPaid / totalAmount) * 100)
  : 0;
```

This value is capped at 100% even if overpaid.

---

## Key Files

| File | Purpose |
|------|---------|
| `shared/database/src/schemas/budget-items.ts` | Budget item schema & status enum |
| `shared/database/src/schemas/payments.ts` | Payment schema |
| `shared/database/src/repositories/budget-items.ts` | Budget item database queries |
| `shared/database/src/repositories/payments.ts` | Payment database queries |
| `app/actions/budget.ts` | Server actions (create, update, delete, add payment) |
| `app/api/budget/route.ts` | GET endpoint for budget list |
| `app/api/budget/summary/route.ts` | GET endpoint for summary stats |
| `src/hooks/use-budget.ts` | React Query hooks for data fetching |
| `src/lib/budget-queries.ts` | Server-side query functions |

---

## UI Components

| Component | Location | Purpose |
|-----------|----------|---------|
| `BudgetList` | `_components/budget-list.tsx` | Main table with sorting, filtering |
| `BudgetSummary` | `_components/budget-summary.tsx` | Circular progress & totals |
| `PaymentDrawerContent` | `_components/payment-drawer-content/` | Payment modal overlay |
| `PaymentForm` | `_components/payment-form/` | Add new payment form |
| `PaymentList` | `_components/payment-list/` | List of payments with delete |
| `NewBudgetItemPopover` | `new/_components/` | Create budget item modal |

---

## Optimistic Updates

All mutations use optimistic UI updates for instant feedback:

1. UI updates immediately with expected result
2. Server action runs in background
3. On success: cache invalidated to sync with server
4. On failure: cache invalidated to revert to actual state

This provides a responsive experience while maintaining data integrity.
