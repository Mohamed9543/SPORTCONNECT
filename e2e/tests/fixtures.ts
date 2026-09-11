import type { Page } from '@playwright/test';
import { expect } from '@playwright/test';

export const DEMO_PASSWORD = 'DemoPassword123!';
export const ADMIN_EMAIL = 'admin@sportconnect.demo';
export const ORGANIZER_EMAIL = 'organizer@sportconnect.demo';
export const USER_EMAIL = 'user@sportconnect.demo';

/**
 * Fills the login form at /login with the given credentials and submits it.
 * On success, LoginPage navigates to /app/discover, so we wait for the URL
 * to leave /login. Callers that expect a login failure should not call this
 * helper's success assertion path themselves - use it and then check the
 * resulting state/error message instead.
 */
export async function login(page: Page, email: string, password: string): Promise<void> {
  await page.goto('/login');
  await page.getByLabel(/email/i).fill(email);
  await page.getByLabel(/password/i).fill(password);
  await page.getByRole('button', { name: /log in|logging in/i }).click();
}

/** Logs in and waits for the redirect into the authenticated /app/* area. */
export async function loginAndWaitForApp(page: Page, email: string, password: string): Promise<void> {
  await login(page, email, password);
  await page.waitForURL(/\/app\//, { timeout: 10_000 });
}

/** Logs out via the visible "Log out" control in the app or admin layout. */
export async function logout(page: Page): Promise<void> {
  await page.getByRole('button', { name: /log out|logout/i }).first().click();
}

export { expect };
