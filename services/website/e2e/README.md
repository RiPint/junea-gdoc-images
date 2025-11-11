# E2E Tests with Playwright

This directory contains end-to-end tests for the Junea website using Playwright.

## Structure

```
e2e/
├── fixtures/
│   └── base.ts          # Base test fixtures and helpers
├── example.spec.ts       # Example homepage and accessibility tests
├── auth.spec.ts          # Authentication flow tests
├── i18n.spec.ts          # Internationalization tests
└── README.md            # This file
```

## Running Tests

### Run all tests

```bash
pnpm test:e2e
```

### Run tests in UI mode (interactive)

```bash
pnpm test:e2e:ui
```

### Run tests in headed mode (see the browser)

```bash
pnpm test:e2e:headed
```

### Run specific test file

```bash
pnpm test:e2e e2e/i18n.spec.ts
```

### Run tests in a specific browser

```bash
pnpm test:e2e --project=chromium
pnpm test:e2e --project=firefox
pnpm test:e2e --project=webkit
```

### Debug tests

```bash
pnpm test:e2e:debug
```

## Writing Tests

### Basic Test Structure

```typescript
import { test, expect } from './fixtures/base';

test.describe('Feature Name', () => {
  test('should do something', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('h1')).toBeVisible();
  });
});
```

### Using Locale Helper

```typescript
import { test, expect, gotoLocale } from './fixtures/base';

test('should load French page', async ({ page }) => {
  await gotoLocale(page, '/about', 'fr');
  // Test French version
});

test('should load English page', async ({ page }) => {
  await gotoLocale(page, '/about', 'en');
  // Test English version
});
```

### Testing Authenticated Routes

For authenticated routes, you may need to set up authentication state. See Playwright's documentation on [authentication](https://playwright.dev/docs/auth).

## Best Practices

1. **Use data-testid attributes** for critical elements to make tests more resilient:
   ```tsx
   <button data-testid="submit-button">Submit</button>
   ```

2. **Wait for network idle** when testing page loads:
   ```typescript
   await page.waitForLoadState('networkidle');
   ```

3. **Use explicit waits** for dynamic content:
   ```typescript
   await expect(page.locator('[data-testid="content"]')).toBeVisible();
   ```

4. **Group related tests** using `test.describe`:
   ```typescript
   test.describe('User Profile', () => {
     // Related tests
   });
   ```

5. **Use page object pattern** for complex pages (create in `e2e/pages/` directory)

6. **Test accessibility** using @axe-core/playwright:
   ```typescript
   import AxeBuilder from '@axe-core/playwright';
   
   const accessibilityScanResults = await new AxeBuilder({ page }).analyze();
   expect(accessibilityScanResults.violations).toEqual([]);
   ```

## CI/CD Integration

Tests are configured to run in CI with:
- Single worker (sequential execution)
- 2 retries for flaky tests
- HTML and GitHub reporters
- Automatic screenshots and videos on failure

## Configuration

The main configuration is in `playwright.config.ts`. Key settings:

- **Base URL**: `http://localhost:3000` (configurable via `PLAYWRIGHT_TEST_BASE_URL`)
- **Test directory**: `./e2e`
- **Browsers**: Chromium, Firefox, WebKit, Mobile Chrome, Mobile Safari
- **Web server**: Automatically starts Next.js dev server before tests

## Debugging

### View test report

```bash
pnpm test:e2e:report
```

### View traces

After a test failure, traces are automatically collected. View them with:

```bash
pnpm dlx playwright show-trace trace.zip
```

### VS Code Extension

Install the [Playwright Test for VSCode](https://marketplace.visualstudio.com/items?itemName=ms-playwright.playwright) extension for:
- Running tests from the editor
- Setting breakpoints
- Viewing test results inline

## Resources

- [Playwright Documentation](https://playwright.dev/)
- [Next.js Testing Documentation](https://nextjs.org/docs/testing/playwright)
- [Best Practices](https://playwright.dev/docs/best-practices)

