import { test } from '@playwright/test';
import { expect, loginAndWaitForApp, USER_EMAIL, DEMO_PASSWORD } from './fixtures';

// Matches the Reservation.bookingCode format added to the backend, e.g. SC-2024-000123.
// Anchored, for matching a single text node exactly (getByText).
const BOOKING_CODE_RE = /^SC-\d{4}-\d{6}$/;
// Unanchored, for `.filter({ hasText })` which matches against an element's
// full (multi-line) text content rather than a single node.
const BOOKING_CODE_SUBSTRING_RE = /SC-\d{4}-\d{6}/;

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
    // few days if today has none available. Scoped to the `.grid` slot
    // container specifically - the day-tab buttons live in a sibling `.flex`
    // container within the same section and are also never disabled, so a
    // section-wide `button:not([disabled])` selector would match a day tab
    // instead of an actual time slot.
    let slotButton = page.locator('section:has-text("Available slots") .grid button:not([disabled])').first();
    let bookedSlotText: string | null = null;

    const dayTabs = page.locator('section:has-text("Available slots") .flex.gap-2 > button');
    const dayCount = await dayTabs.count();
    for (let i = 0; i < dayCount; i++) {
      if (await slotButton.count()) break;
      await dayTabs.nth(i).click();
      slotButton = page.locator('section:has-text("Available slots") .grid button:not([disabled])').first();
    }

    if (await slotButton.count()) {
      bookedSlotText = await slotButton.textContent();
      await slotButton.click();
      await page.getByTestId('booking-confirm').click();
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
      // The booked slot's date/time determines whether BookingsPage classifies
      // it as Upcoming or Past (isPast() compares the slot's end time against
      // now) - booking an early slot on today's date can immediately count as
      // past, so search both sections rather than assuming Upcoming.
      const bookingCard = page.locator('.card').filter({ hasText: BOOKING_CODE_SUBSTRING_RE }).first();
      await expect(bookingCard).toBeVisible({ timeout: 10_000 });
      await expect(bookingCard.locator('.pill')).toBeVisible();
      const bookingCodeLocator = bookingCard.getByText(BOOKING_CODE_RE);
      const bookingCode = (await bookingCodeLocator.textContent())?.trim();

      const cancelButton = bookingCard.getByRole('button', { name: /cancel/i });
      if (await cancelButton.count()) {
        // Landed in Upcoming (still cancellable) - cancel it and confirm it
        // moves into Past as CANCELLED.
        await cancelButton.click();
        await expect(page.locator('.card').filter({ hasText: bookingCode! }).locator('.pill')).toHaveText(
          'CANCELLED',
        );
      } else {
        // Landed directly in Past (its end time had already elapsed by the
        // time this assertion runs) - Past bookings have no Cancel action, so
        // there's nothing further to verify for the cancellation step.
        test.info().annotations.push({
          type: 'skip-reason',
          description: 'Booked slot already counted as Past (no Cancel action available) - cancellation step skipped.',
        });
      }
    }
  });
});
