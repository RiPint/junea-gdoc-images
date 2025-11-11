import * as weddingsRepository from "./weddings";
import * as potsRepository from "./pots";
import * as categoriesRepository from "./categories";
import * as menusRepository from "./menus";
import * as guestsRepository from "./guests";
import * as rsvpHistoryRepository from "./rsvp-history";

export * from "./weddings";
export * from "./pots";
export * from "./categories";
export * from "./menus";
export * from "./guests";
export * from "./rsvp-history";

export const repositories = {
  ...weddingsRepository,
  ...potsRepository,
  ...categoriesRepository,
  ...menusRepository,
  ...guestsRepository,
  ...rsvpHistoryRepository,
} as const;

