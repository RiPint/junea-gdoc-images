import * as weddingsRepository from "./weddings";
import * as potsRepository from "./pots";
import * as menusRepository from "./menus";
import * as guestsRepository from "./guests";
import * as rsvpHistoryRepository from "./rsvp-history";
import * as budgetItemsRepository from "./budget-items";
import * as vendorsRepository from "./vendors";
import * as paymentsRepository from "./payments";
import * as rsvpFormConfigsRepository from "./rsvp-form-configs";
import * as rsvpResponsesRepository from "./rsvp-responses";
import * as weddingSitesRepository from "./wedding-sites";
import * as potItemsRepository from "./pot-items";
import * as potContributionsRepository from "./pot-contributions";
import * as todosRepository from "./todos";
import * as legalPagesRepository from "./legal-pages";
import * as faqItemsRepository from "./faq-items";
import * as faqPublishedContentRepository from "./faq-published-content";

export * from "./weddings";
export * from "./pots";
export * from "./menus";
export * from "./guests";
export * from "./rsvp-history";
export * from "./budget-items";
export * from "./vendors";
export * from "./payments";
export * from "./rsvp-form-configs";
export * from "./rsvp-responses";
export * from "./wedding-sites";
export * from "./pot-items";
export * from "./pot-contributions";
export * from "./todos";
export * from "./legal-pages";
export * from "./faq-items";
export * from "./faq-published-content";

export const repositories = {
  ...weddingsRepository,
  ...potsRepository,
  ...menusRepository,
  ...guestsRepository,
  ...rsvpHistoryRepository,
  ...budgetItemsRepository,
  ...vendorsRepository,
  ...paymentsRepository,
  ...rsvpFormConfigsRepository,
  ...rsvpResponsesRepository,
  ...weddingSitesRepository,
  ...potItemsRepository,
  ...potContributionsRepository,
  ...todosRepository,
  ...legalPagesRepository,
  ...faqItemsRepository,
  ...faqPublishedContentRepository,
} as const;

