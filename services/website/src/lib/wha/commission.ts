// W-HA fee structure: fixed 0.16 EUR + 1.7% per transaction
const WHA_FIXED_FEE = 0.16;
const WHA_PERCENTAGE_FEE = 0.017;

// Junea margin (configurable)
const JUNEA_MARGIN_PERCENTAGE = 0.005; // 0.5%

export type FeeBreakdown = {
  /** Total amount charged to the contributor */
  totalAmount: number;
  /** Net amount received by the couple's wallet */
  netAmount: number;
  /** W-HA processing fee */
  whaFee: number;
  /** Junea platform fee */
  juneaFee: number;
  /** Total fees */
  totalFees: number;
};

/**
 * Calculate fees for a given contribution amount.
 * The contribution amount is what the couple receives.
 * Fees are added on top (contributor pays more).
 */
export function calculateFeesOnTop(contributionAmount: number): FeeBreakdown {
  const whaFee = Math.round((WHA_FIXED_FEE + contributionAmount * WHA_PERCENTAGE_FEE) * 100) / 100;
  const juneaFee = Math.round(contributionAmount * JUNEA_MARGIN_PERCENTAGE * 100) / 100;
  const totalFees = Math.round((whaFee + juneaFee) * 100) / 100;
  const totalAmount = Math.round((contributionAmount + totalFees) * 100) / 100;

  return {
    totalAmount,
    netAmount: contributionAmount,
    whaFee,
    juneaFee,
    totalFees,
  };
}

/**
 * Calculate fees included in the amount (contributor pays exact amount, couple receives less).
 */
export function calculateFeesIncluded(totalAmount: number): FeeBreakdown {
  const whaFee = Math.round((WHA_FIXED_FEE + totalAmount * WHA_PERCENTAGE_FEE) * 100) / 100;
  const juneaFee = Math.round(totalAmount * JUNEA_MARGIN_PERCENTAGE * 100) / 100;
  const totalFees = Math.round((whaFee + juneaFee) * 100) / 100;
  const netAmount = Math.round((totalAmount - totalFees) * 100) / 100;

  return {
    totalAmount,
    netAmount,
    whaFee,
    juneaFee,
    totalFees,
  };
}
