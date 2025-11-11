export type Environment = "development" | "staging" | "production";

export const defaultEnvironment: Environment = "development";

export const withDefault = (value: string | undefined, fallback: string): string => {
  return value && value.length > 0 ? value : fallback;
};
