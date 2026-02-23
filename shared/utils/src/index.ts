export { normalizeName, levenshtein, areNamesSimilar } from "./fuzzy-match";

export const noop = (): void => {
  return undefined;
};

export const assert = (condition: unknown, message: string): asserts condition => {
  if (!condition) {
    throw new Error(message);
  }
};
