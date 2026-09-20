import { test } from '@playwright/test';
import { expect, loginAndWaitForApp, ADMIN_EMAIL, DEMO_PASSWORD } from './fixtures';

test.describe('Admin journey (ADMIN)', () => {
  test('dashboard, analytics, clubs verification, and settings feature flags', async ({ page }) => {
    await loginAndWaitForApp(page, ADMIN_EMAIL, DEMO_PASSWORD);

    // --- Dashboard ---
    await page.goto('/admin');
    await expect(page.getByRole('heading', { name: 'Admin Dashboard' })).toBeVisible();
    for (const label of ['Users', 'Clubs', 'Facilities', 'Activities', 'Reservations']) {
      await expect(page.getByText(label, { exact: true }).first()).toBeVisible();
    }

    // --- Analytics ---
    await page.goto('/admin/analytics');
    await expect(page.getByRole('heading', { name: 'Analytics' })).toBeVisible();
    for (const label of ['Daily active users', 'Monthly active users', 'Total users']) {
      await expect(page.getByText(label, { exact: true })).toBeVisible();
    }

    // --- Clubs: toggle "Mark verified" on the first row ---
    await page.goto('/admin/clubs');
    await expect(page.getByRole('heading', { name: 'Clubs' })).toBeVisible();

    const rows = page.locator('table tbody tr');
    await expect(rows.first()).toBeVisible({ timeout: 10_000 });

    const firstRow = rows.first();
    const verifyButton = firstRow.getByRole('button', { name: /mark verified/i });

    if (await verifyButton.count()) {
      await verifyButton.click();
      await expect(firstRow.getByRole('button', { name: /^s*Verifieds*$/i })).toBeVisible({ timeout: 10_000 });
    } else {
      // First row is already verified - flip it off and back on to still
      // exercise the toggle interaction, ending on "Verified".
      const unverifyButton = firstRow.getByRole('button', { name: /^s*Verifieds*$/i });
      await expect(unverifyButton).toBeVisible();
      await unverifyButton.click();
      await expect(firstRow.getByRole('button', { name: /mark verified/i })).toBeVisible({ timeout: 10_000 });
      await firstRow.getByRole('button', { name: /mark verified/i }).click();
      await expect(firstRow.getByRole('button', { name: /^s*Verifieds*$/i })).toBeVisible({ timeout: 10_000 });
    }

    // --- Settings: feature flag toggle renders and is clickable ---
    await page.goto('/admin/settings');
    await expect(page.getByRole('heading', { name: 'Settings' })).toBeVisible();

    const toggles = page.locator('button[aria-pressed]');
    await expect(toggles.first()).toBeVisible({ timeout: 10_000 });
    // Clicking should not throw, and the UI updates (optimistically or on reload)
    // without leaving the page in an error state.
    await toggles.first().click();
    await expect(page.getByRole('heading', { name: 'Settings' })).toBeVisible();
  });
});
