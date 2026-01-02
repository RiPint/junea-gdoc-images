/**
 * Format a number as currency with the given locale.
 * Shows decimals only when they exist (15 → "15 €", 15.5 → "15,5 €")
 */
export function formatCurrency(amount: number, locale: string): string {
  const hasDecimals = amount % 1 !== 0;
  return amount.toLocaleString(locale, {
    minimumFractionDigits: 0,
    maximumFractionDigits: hasDecimals ? 2 : 0
  }) + " €";
}
