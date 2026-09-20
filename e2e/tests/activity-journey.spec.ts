import { test } from '@playwright/test';
import { expect, loginAndWaitForApp, USER_EMAIL, DEMO_PASSWORD } from './fixtures';

test.describe('Activity journey (USER)', () => {
  test('join an open activity with room, then leave it', async ({ page }) => {
    await loginAndWaitForApp(page, USER_EMAIL, DEMO_PASSWORD);

    await page.goto('/app/activities');

    const activityCards = page.locator('a[href^="/app/activities/"]');
    await expect(activityCards.first()).toBeVisible({ timeout: 10_000 });

    const count = await activityCards.count();
    let opened = false;
    for (let i = 0; i < count; i++) {
      const card = activityCards.nth(i);
      // Cards for FULL activities show a "FULL" badge - skip those and pick
      // the first activity that still has room.
      const isFull = await card.getByText('FULL', { exact: true }).count();
      if (isFull) continue;
      await card.click();
      opened = true;
      break;
    }

    test.skip(!opened, 'No open activity with available room was found to join.');

    await expect(page).toHaveURL(/\/app\/activities\//);

    const joinButton = page.getByRole('button', { name: /^join activity$/i });
    const leaveButton = page.getByRole('button', { name: /^leave activity$/i });

    // Wait for the page to finish loading (either action button) before
    // deciding, otherwise count() can run before the activity has rendered.
    await expect(joinButton.or(leaveButton)).toBeVisible({ timeout: 10_000 });

    // If we're already a participant (e.g. re-running the suite), leave first
    // so the join step below is deterministic.
    if (await leaveButton.count()) {
      await leaveButton.click();
      await expect(joinButton).toBeVisible();
    }

    const playersInfo = page.locator('text=/^\\d+ \\/ \\d+$/');
    const beforeText = (await playersInfo.first().textContent()) || '';
    const beforeCount = Number(beforeText.split('/')[0].trim());

    await joinButton.click();

    // Either the participant count increments, or the button flips to Leave.
    await expect(leaveButton).toBeVisible({ timeout: 10_000 });
    const afterText = (await playersInfo.first().textContent()) || '';
    const afterCount = Number(afterText.split('/')[0].trim());
    expect(afterCount).toBe(beforeCount + 1);

    // Leave and assert it reverts.
    await leaveButton.click();
    await expect(joinButton).toBeVisible({ timeout: 10_000 });
    const revertedText = (await playersInfo.first().textContent()) || '';
    const revertedCount = Number(revertedText.split('/')[0].trim());
    expect(revertedCount).toBe(beforeCount);
  });
});
