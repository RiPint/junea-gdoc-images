import { weddingQueries } from './queries-weddings'
import { guestQueries } from './queries-guests'
import { potQueries } from './queries-pots'
import { rsvpQueries } from './queries-rsvp'
import { menuQueries } from './queries-menus'
import { categoryQueries } from './queries-categories'

// Re-export all types
export type {
  Wedding,
  NewWedding,
  CreateWeddingRequest,
  UpdateWeddingRequest,
} from './queries-weddings'

export type {
  Guest,
  NewGuest,
  AttendanceStatus,
  CreateGuestRequest,
  UpdateGuestRequest,
} from './queries-guests'

export type {
  Pot,
  NewPot,
  CreatePotRequest,
  UpdatePotRequest,
  PotContribution,
  CreateContributionRequest,
} from './queries-pots'

export type {
  RsvpHistory,
  NewRsvpHistory,
  RsvpHistoryWithGuest,
  RsvpStats,
} from './queries-rsvp'

export type {
  Menu,
  NewMenu,
  CreateMenuRequest,
  UpdateMenuRequest,
} from './queries-menus'

export type {
  Category,
  NewCategory,
  CreateCategoryRequest,
  UpdateCategoryRequest,
} from './queries-categories'

// Unified queries object
export const queries = {
  wedding: weddingQueries,
  guest: guestQueries,
  pot: potQueries,
  rsvp: rsvpQueries,
  menu: menuQueries,
  category: categoryQueries,
}

