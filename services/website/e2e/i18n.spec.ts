import { test, expect, gotoLocale } from './fixtures/base';

test.describe('Internationalization', () => {
  test('French routes should not have locale prefix', async ({ page }) => {
    await gotoLocale(page, '/', 'fr');
    
    expect(page.url()).not.toContain('/en');
    expect(page.url()).toMatch(/localhost:3000\/$/);
  });

  test('English routes should have /en prefix', async ({ page }) => {
    await gotoLocale(page, '/', 'en');
    
    expect(page.url()).toContain('/en');
  });

  test('nested routes should maintain locale prefix', async ({ page }) => {
    // Test with a nested route (adjust based on your actual routes)
    await gotoLocale(page, '/about', 'en');
    
    await page.waitForLoadState('networkidle');
    
    // Should maintain /en prefix
    expect(page.url()).toContain('/en/about');
  });

  test('French nested routes should not have locale prefix', async ({ page }) => {
    // Test with a nested route (adjust based on your actual routes)
    await gotoLocale(page, '/about', 'fr');
    
    await page.waitForLoadState('networkidle');
    
    // Should not have /en prefix
    expect(page.url()).not.toContain('/en');
  });

  test('locale switcher should preserve current path', async ({ page }) => {
    // Start on French about page
    await gotoLocale(page, '/about', 'fr');
    
    const currentPath = new URL(page.url()).pathname;
    
    // Find and click locale switcher
    const localeSwitcher = page.locator('[data-testid="locale-switcher"]').or(
      page.locator('button:has-text("EN")'),
    );
    
    if (await localeSwitcher.isVisible()) {
      await localeSwitcher.click();
      await page.waitForLoadState('networkidle');
      
      // Should be on /en/about
      expect(page.url()).toContain('/en/about');
    }
  });
});

