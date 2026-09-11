import type { Page } from '@playwright/test';
import { expect } from '@playwright/test';

export const DEMO_PASSWORD = 'DemoPassword123!';
export const ADMIN_EMAIL = 'admin@sportconnect.demo';
export const ORGANIZER_EMAIL = 'organizer@sportconnect.demo';
export const USER_EMAIL = 'user@sportconnect.demo';

/**
 * The app defaults to French (LanguageContext falls back to 'fr' when no
 * locale is stored) and most nav/button text is translated, so English-regex
 * selectors don't match unless we force the English locale first. Call this
 * before the first page.goto in a test - it applies to all subsequent
 * navigations on the same page via addInitScript.
 */
export async function forceEnglishLocale(page: Page): Promise<void> {
  await page.addInitScript(() => window.localStorage.setItem('sportconnect_locale', 'en'));
}

/**
 * Fills the login form at /login with the given credentials and submits it.
 * On success, LoginPage navigates to /app/discover, so we wait for the URL
 * to leave /login. Callers that expect a login failure should not call this
 * helper's success assertion path themselves - use it and then check the
 * resulting state/error message instead.
 *
 * Selectors avoid getByLabel(/password/i) because PasswordInput's show/hide
 * toggle button also carries an aria-label containing "password" ("Show
 * password"), which getByLabel can match instead of the actual input.
 */
export async function login(page: Page, email: string, password: string): Promise<void> {
  await forceEnglishLocale(page);
  await page.goto('/login');
  await page.locator('#email').fill(email);
  await page.locator('input[type="password"]').fill(password);
  await page.locator('form button[type="submit"]').click();
}

/** Logs in and waits for the redirect into the authenticated /app/* area. */
export async function loginAndWaitForApp(page: Page, email: string, password: string): Promise<void> {
  await login(page, email, password);
  await page.waitForURL(/\/app\//, { timeout: 10_000 });
}

/** Logs out via the visible "Log out" control in the app or admin layout. */
export async function logout(page: Page): Promise<void> {
  await page.getByRole('button', { name: /log out/i }).first().click();
}

export { expect };
