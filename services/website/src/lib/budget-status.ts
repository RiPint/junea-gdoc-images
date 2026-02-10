import type { BudgetItemStatus } from "@junea/database";

/**
 * Determine the default status for a new budget item based on amounts:
 * - If no estimatedAmount is set → "pending" (Devis en attente)
 * - If estimatedAmount is set → "to_pay" (A regler)
 */
export function getDefaultStatus(estimatedAmount?: number): BudgetItemStatus {
  const hasAmount = estimatedAmount !== undefined && estimatedAmount > 0;
  return hasAmount ? "to_pay" : "pending";
}

/**
 * Calculate the new status based on payment rules:
 * - If paid >= totalAmount → "paid"
 * - If paid >= depositAmount AND paid < totalAmount → "deposit_paid"
 * - If paid < depositAmount → null (no status change)
 * - If no depositAmount set, any payment > 0 triggers "deposit_paid"
 */
export function calculateNewStatus(
  totalPaid: number,
  totalAmount: number | null,
  depositAmount: number | null
): BudgetItemStatus | null {
  // If paid >= total amount → "paid" (fully paid)
  if (totalAmount && totalAmount > 0 && totalPaid >= totalAmount) {
    return "paid";
  }

  // If no deposit amount is set, use old behavior: any payment triggers "deposit_paid"
  if (depositAmount === null || depositAmount === undefined || depositAmount <= 0) {
    if (totalPaid > 0) {
      return "deposit_paid";
    }
    return null; // No change if no payments
  }

  // If paid >= deposit amount → "deposit_paid"
  if (totalPaid >= depositAmount) {
    return "deposit_paid";
  }

  // If paid < deposit amount → no status change (just progress bar update)
  return null;
}
