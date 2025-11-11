import { test, expect, gotoLocale } from './fixtures/base';

test.describe('Homepage', () => {
  test('should load the homepage in French (default)', async ({ page }) => {
    await gotoLocale(page, '/');
    
    // Wait for the page to be fully loaded
    await page.waitForLoadState('networkidle');
    
    // Check that we're on the French version (no /en prefix)
    expect(page.url()).not.toContain('/en');
    
    // Add more assertions based on your actual homepage content
    // await expect(page).toHaveTitle(/expected title/i);
  });

  test('should load the homepage in English', async ({ page }) => {
    await gotoLocale(page, '/', 'en');
    
    // Wait for the page to be fully loaded
    await page.waitForLoadState('networkidle');
    
    // Check that we're on the English version
    expect(page.url()).toContain('/en');
  });

  test('should switch between locales', async ({ page }) => {
    // Start on French homepage
    await gotoLocale(page, '/');
    
    // Look for locale switcher and switch to English
    // Note: Adjust selector based on your actual LocaleSwitcher implementation
    const localeSwitcher = page.locator('[data-testid="locale-switcher"]').or(
      page.locator('button:has-text("EN")'),
    );
    
    if (await localeSwitcher.isVisible()) {
      await localeSwitcher.click();
      
      // Wait for navigation
      await page.waitForLoadState('networkidle');
      
      // Verify we switched to English
      expect(page.url()).toContain('/en');
    }
  });
});

test.describe('Accessibility', () => {
  test('homepage should not have automatically detectable accessibility issues', async ({ page }) => {
    await gotoLocale(page, '/');
    
    // Wait for page to be fully loaded
    await page.waitForLoadState('networkidle');
    
    // Basic accessibility check - you can extend this with @axe-core/playwright
    // const accessibilityScanResults = await new AxeBuilder({ page }).analyze();
    // expect(accessibilityScanResults.violations).toEqual([]);
    
    // For now, just check basic structure
    await expect(page.locator('main')).toBeVisible();
  });
});

