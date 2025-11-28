// Server-side API functions (for use in Server Components and Server Actions)
// These functions can directly access the database and don't need to go through HTTP endpoints

import { getDatabase, repositories } from '@junea/database'

// Re-export repositories for server-side use
export const apiServerSide = {
  // Direct database access through repositories
  repositories,

  // Database client for custom queries
  getDatabase,
}

// Re-export database types
export type { Database, DatabaseOptions } from '@junea/database'
export * from '@junea/database'

