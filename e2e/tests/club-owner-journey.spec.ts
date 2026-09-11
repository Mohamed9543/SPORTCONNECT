import { test } from '@playwright/test';
import { expect, loginAndWaitForApp, ORGANIZER_EMAIL, DEMO_PASSWORD } from './fixtures';

test.describe('Club owner journey (ORGANIZER)', () => {
  test('club owner dashboard renders totals without error', async ({ page }) => {
    await loginAndWaitForApp(page, ORGANIZER_EMAIL, DEMO_PASSWORD);

    await page.goto('/app/club-owner');
    await expect(page.getByRole('heading', { name: 'Club Owner Dashboard' })).toBeVisible();

    // Stat cards: Clubs, Facilities, Reservations, Revenue (DT), Avg rating.
    for (const label of ['Clubs', 'Facilities', 'Reservations', 'Revenue (DT)']) {
      await expect(page.getByText(label, { exact: true })).toBeVisible();
    }

    // The facilities table renders (either rows, or the empty-state message).
    await expect(page.locator('table')).toBeVisible();
  });
});
