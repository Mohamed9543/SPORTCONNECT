import { test } from '@playwright/test';
import { expect, forceEnglishLocale, login, loginAndWaitForApp, logout, USER_EMAIL, DEMO_PASSWORD } from './fixtures';

test.describe('Authentication', () => {
  test('landing page loads and shows a login link', async ({ page }) => {
    await forceEnglishLocale(page);
    await page.goto('/');
    await expect(page.getByText('SportConnect').first()).toBeVisible();
    // Selector is href-based rather than text-based since the label is
    // localized (French by default) and only forced to English here.
    await expect(page.locator('a[href="/login"]').first()).toBeVisible();
  });

  test('login with demo USER account succeeds and redirects into /app', async ({ page }) => {
    await loginAndWaitForApp(page, USER_EMAIL, DEMO_PASSWORD);
    await expect(page).toHaveURL(/\/app\//);
  });

  test('login with wrong password shows an error and stays on /login', async ({ page }) => {
    await login(page, USER_EMAIL, 'not-the-right-password');
    // The form shows a server/client error message and does not navigate away.
    await expect(page).toHaveURL(/\/login/);
    await expect(page.locator('form')).toContainText(/./); // form still present
    await expect(page.locator('p.text-\\[var\\(--color-error\\)\\]')).toBeVisible();
  });

  test('logout returns to a public page', async ({ page }) => {
    await loginAndWaitForApp(page, USER_EMAIL, DEMO_PASSWORD);
    await logout(page);
    // Logging out clears the authenticated user, so ProtectedRoute redirects to /login.
    await expect(page).toHaveURL(/\/login/);
  });
});
