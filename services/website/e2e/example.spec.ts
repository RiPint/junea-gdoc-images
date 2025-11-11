import { test, expect, gotoLocale } from './fixtures/base';

test.describe('Homepage', () => {
  test('should load the homepage in French (default)', async ({ page }) => {
    await gotoLocale(page, '/');
    
    // Wait for the page to be fully loaded
    await page.waitForLoadState('networkidle');
    
    // Check that we're on the French version (no /en prefix)
    expect(page.url()).not.toContain('/en');
    
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(/bienvenue/i);
    await expect(page.getByTestId('current-locale')).toHaveText('fr');

    // Add more assertions based on your actual homepage content
    // await expect(page).toHaveTitle(/expected title/i);
  });

  test('should load the homepage in English', async ({ page }) => {
    await gotoLocale(page, '/', 'en');
    
    // Wait for the page to be fully loaded
    await page.waitForLoadState('networkidle');
    
    // Check that we're on the English version
    await expect(page).toHaveURL(/\/en\/?$/i);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(/welcome/i);
    await expect(page.getByTestId('current-locale')).toHaveText('en');
  });

  test('should switch between locales', async ({ page }) => {
    // Start on French homepage
    await gotoLocale(page, '/');
    
    // Look for locale switcher and switch to English
    // Note: Adjust selector based on your actual LocaleSwitcher implementation
    const englishButton = page.locator('[data-testid="locale-button-en"]:visible');
    await expect(englishButton).toBeVisible();

    await englishButton.click();
    await page.waitForURL(/\/en(\/)?$/i);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(/welcome/i);
    await expect(page.locator('[data-testid="current-locale"]:visible')).toHaveText('en');

    const frenchButton = page.locator('[data-testid="locale-button-fr"]:visible');
    await frenchButton.click();
    await page.waitForURL((url) => url.pathname === '/' || url.pathname === '/fr');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(/bienvenue/i);
    await expect(page.locator('[data-testid="current-locale"]:visible')).toHaveText('fr');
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

