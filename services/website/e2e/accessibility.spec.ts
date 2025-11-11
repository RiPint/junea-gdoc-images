import { test, expect, gotoLocale } from './fixtures/base';
import { AxeBuilder } from '@axe-core/playwright';

test.describe('Accessibility Testing', () => {
  test('homepage (French) should not have accessibility violations', async ({ page }) => {
    await gotoLocale(page, '/', 'fr');
    await page.waitForLoadState('networkidle');

    // @ts-expect-error - Type mismatch between @axe-core/playwright and @playwright/test versions
    const accessibilityScanResults = await new AxeBuilder({ page })
      .analyze();

    expect(accessibilityScanResults.violations).toEqual([]);
  });

  test('homepage (English) should not have accessibility violations', async ({ page }) => {
    await gotoLocale(page, '/', 'en');
    await page.waitForLoadState('networkidle');

    // @ts-expect-error - Type mismatch between @axe-core/playwright and @playwright/test versions
    const accessibilityScanResults = await new AxeBuilder({ page })
      .analyze();

    expect(accessibilityScanResults.violations).toEqual([]);
  });

  test('should have proper heading hierarchy', async ({ page }) => {
    await gotoLocale(page, '/');
    await page.waitForLoadState('networkidle');

    // Check that there's an h1
    const h1Count = await page.locator('h1').count();
    expect(h1Count).toBeGreaterThan(0);

    // Run accessibility scan with focus on heading structure
    // @ts-expect-error - Type mismatch between @axe-core/playwright and @playwright/test versions
    const accessibilityScanResults = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa'])
      .analyze();

    expect(accessibilityScanResults.violations).toEqual([]);
  });

  test('interactive elements should be keyboard accessible', async ({ page }) => {
    await gotoLocale(page, '/');
    await page.waitForLoadState('networkidle');

    // Test keyboard navigation for locale switcher
    const localeSwitcher = page.getByTestId('locale-switcher');
    
    if (await localeSwitcher.isVisible()) {
      // Focus first button
      await page.keyboard.press('Tab');
      
      // Check that a focusable element is focused
      const focusedElement = await page.evaluate(() => document.activeElement?.tagName);
      expect(focusedElement).toBeTruthy();
    }

    // Run accessibility scan focusing on keyboard navigation
    // @ts-expect-error - Type mismatch between @axe-core/playwright and @playwright/test versions
    const accessibilityScanResults = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag21a'])
      .analyze();

    expect(accessibilityScanResults.violations).toEqual([]);
  });

  test('should have sufficient color contrast', async ({ page }) => {
    await gotoLocale(page, '/');
    await page.waitForLoadState('networkidle');

    // @ts-expect-error - Type mismatch between @axe-core/playwright and @playwright/test versions
    const accessibilityScanResults = await new AxeBuilder({ page })
      .withTags(['wcag2aa'])
      .analyze();

    // Filter for color contrast violations
    const contrastViolations = accessibilityScanResults.violations.filter(
      (violation) => violation.id === 'color-contrast',
    );

    expect(contrastViolations).toEqual([]);
  });

  test('images should have alt text', async ({ page }) => {
    await gotoLocale(page, '/');
    await page.waitForLoadState('networkidle');

    // @ts-expect-error - Type mismatch between @axe-core/playwright and @playwright/test versions
    const accessibilityScanResults = await new AxeBuilder({ page })
      .withTags(['wcag2a'])
      .analyze();

    // Filter for image alt text violations
    const imageViolations = accessibilityScanResults.violations.filter(
      (violation) => violation.id === 'image-alt',
    );

    expect(imageViolations).toEqual([]);
  });

  test('forms should have proper labels', async ({ page }) => {
    // This test assumes you have forms on some pages
    // Adjust the route as needed
    await gotoLocale(page, '/');
    await page.waitForLoadState('networkidle');

    // @ts-expect-error - Type mismatch between @axe-core/playwright and @playwright/test versions
    const accessibilityScanResults = await new AxeBuilder({ page })
      .withTags(['wcag2a'])
      .analyze();

    // Filter for form label violations
    const formViolations = accessibilityScanResults.violations.filter(
      (violation) => violation.id === 'label' || violation.id === 'aria-input-field-name',
    );

    expect(formViolations).toEqual([]);
  });

  test('page should have a main landmark', async ({ page }) => {
    await gotoLocale(page, '/');
    await page.waitForLoadState('networkidle');

    // Check for main element
    const mainElement = page.locator('main');
    await expect(mainElement).toBeVisible();

    // Run full accessibility scan
    // @ts-expect-error - Type mismatch between @axe-core/playwright and @playwright/test versions
    const accessibilityScanResults = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa'])
      .analyze();

    expect(accessibilityScanResults.violations).toEqual([]);
  });
});

