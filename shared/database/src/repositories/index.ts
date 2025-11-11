import * as userRepository from "./users";

export * from "./users";

export const repositories = {
  ...userRepository
} as const;

