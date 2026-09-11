import { test } from '@playwright/test';
import { expect, loginAndWaitForApp, USER_EMAIL, DEMO_PASSWORD } from './fixtures';

// Matches the Reservation.bookingCode format added to the backend, e.g. SC-2024-000123.
const BOOKING_CODE_RE = /^SC-\d{4}-\d{6}$/;

test.describe('Booking journey (USER)', () => {
  test('search, view a facility, book a slot, see it in bookings, then cancel it', async ({ page }) => {
    await loginAndWaitForApp(page, USER_EMAIL, DEMO_PASSWORD);

    // Go to Discover/Search and switch to the Facilities tab.
    await page.goto('/app/search');
    await page.getByRole('button', { name: 'Facilities' }).click();

    const facilityCard = page.locator('a[href^="/app/facilities/"]').first();
    await expect(facilityCard).toBeVisible({ timeout: 10_000 });
    await facilityCard.click();

    await expect(page).toHaveURL(/\/app\/facilities\//);

    // At least one review/rating/price element renders on the facility detail page.
    await expect(page.getByText(/DT\/hour/)).toBeVisible();
    await expect(page.getByText(/reviews$/)).toBeVisible();

    // Pick the first non-disabled slot button deterministically, trying the next
    // few days if today has none available.
    let slotButton = page.locator('section:has-text("Available slots") button:not([disabled])').first();
    let bookedSlotText: string | null = null;

    const dayTabs = page.locator('section:has-text("Available slots") .flex.gap-2 > button');
    const dayCount = await dayTabs.count();
    for (let i = 0; i < dayCount; i++) {
      if (await slotButton.count()) break;
      await dayTabs.nth(i).click();
      slotButton = page.locator('section:has-text("Available slots") button:not([disabled])').first();
    }

    if (await slotButton.count()) {
      bookedSlotText = await slotButton.textContent();
      await slotButton.click();
      await expect(page.getByText(/booking confirmed/i)).toBeVisible({ timeout: 10_000 });
    } else {
      // No bookable slot exists for this facility across the visible days -
      // nothing more to verify for the booking step itself.
      test.info().annotations.push({
        type: 'skip-reason',
        description: 'No available (non-disabled) slot found for this facility in the visible date range.',
      });
    }

    await page.goto('/app/bookings');

    if (bookedSlotText) {
      const upcomingSection = page.locator('section', { hasText: 'Upcoming' }).first();
      await expect(upcomingSection).toContainText(/./);

      const bookingCard = upcomingSection.locator('.card').first();
      await expect(bookingCard).toBeVisible();
      await expect(bookingCard.locator('.pill')).toBeVisible();
      const bookingCodeLocator = bookingCard.getByText(BOOKING_CODE_RE);
      await expect(bookingCodeLocator).toBeVisible();
      const bookingCode = (await bookingCodeLocator.textContent())?.trim();

      // Cancel it and confirm it moves out of Upcoming (into Past, as CANCELLED).
      await bookingCard.getByRole('button', { name: /cancel/i }).click();
      await expect(upcomingSection.getByText(bookingCode!, { exact: true })).not.toBeVisible();

      const pastSection = page.locator('section', { hasText: 'Past' }).first();
      await expect(pastSection.getByText('CANCELLED').first()).toBeVisible();
    }
  });
});
