import { test as base } from '@playwright/test';
import type { Page } from '@playwright/test';

/**
 * Extended test fixtures for the Junea website.
 * Add common utilities and helpers here.
 */

type Fixtures = {
  // Add custom fixtures here as needed
};

export const test = base.extend<Fixtures>({
  // Define custom fixtures here
});

export { expect } from '@playwright/test';

/**
 * Helper to navigate to a specific locale path
 */
export async function gotoLocale(page: Page, path: string, locale: 'fr' | 'en' = 'fr') {
  const url = locale === 'fr' ? path : `/en${path}`;
  await page.goto(url);
}

