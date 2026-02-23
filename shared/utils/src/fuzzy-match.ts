/**
 * Normalize a name: lowercase, strip diacritics, collapse whitespace/hyphens.
 */
export function normalizeName(name: string): string {
  return name
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[-\s]+/g, " ")
    .trim();
}

/**
 * Wagner-Fischer Levenshtein distance between two strings.
 */
export function levenshtein(a: string, b: string): number {
  const m = a.length;
  const n = b.length;

  if (m === 0) return n;
  if (n === 0) return m;

  const prev = new Array<number>(n + 1);
  const curr = new Array<number>(n + 1);

  for (let j = 0; j <= n; j++) prev[j] = j;

  for (let i = 1; i <= m; i++) {
    curr[0] = i;
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      curr[j] = Math.min(
        prev[j] + 1,
        curr[j - 1] + 1,
        prev[j - 1] + cost,
      );
    }
    for (let j = 0; j <= n; j++) prev[j] = curr[j];
  }

  return prev[n];
}

/**
 * Check if two names are similar using normalized Levenshtein distance.
 * For very short names (<=4 chars after normalization), require exact match
 * to avoid false positives (e.g. Léa/Léo).
 */
export function areNamesSimilar(a: string, b: string, threshold = 0.25): boolean {
  const na = normalizeName(a);
  const nb = normalizeName(b);

  if (na === nb) return true;

  const maxLen = Math.max(na.length, nb.length);
  if (maxLen <= 4) return false;

  const distance = levenshtein(na, nb);
  return distance / maxLen <= threshold;
}
