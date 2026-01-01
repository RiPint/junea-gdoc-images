import * as weddingsRepository from "./weddings";
import * as potsRepository from "./pots";
import * as categoriesRepository from "./categories";
import * as menusRepository from "./menus";
import * as guestsRepository from "./guests";
import * as rsvpHistoryRepository from "./rsvp-history";
import * as budgetItemsRepository from "./budget-items";
import * as paymentsRepository from "./payments";

export * from "./weddings";
export * from "./pots";
export * from "./categories";
export * from "./menus";
export * from "./guests";
export * from "./rsvp-history";
export * from "./budget-items";
export * from "./payments";

export const repositories = {
  ...weddingsRepository,
  ...potsRepository,
  ...categoriesRepository,
  ...menusRepository,
  ...guestsRepository,
  ...rsvpHistoryRepository,
  ...budgetItemsRepository,
  ...paymentsRepository,
} as const;

