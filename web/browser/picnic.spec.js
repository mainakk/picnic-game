import { expect, test } from '@playwright/test';

test('two players can start a trip, roll, and recover a seat', async ({ page, browser, baseURL }) => {
  await page.goto('/');
  await page.getByLabel('Your name').fill('River');
  await page.getByRole('button', { name: 'Create room' }).click();
  await expect(page.getByRole('heading', { name: 'Travel party' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Start trip' })).toBeDisabled();
  const invite = await page.getByRole('textbox', { name: 'Invite link' }).inputValue();

  const guestContext = await browser.newContext({ baseURL, viewport: { width: 390, height: 844 }, hasTouch: true });
  try {
    const guest = await guestContext.newPage();
    await guest.goto(invite);
    await guest.getByLabel('Your name').fill('Ash');
    await guest.getByRole('button', { name: 'Join room' }).click();

    await page.getByRole('button', { name: 'Start trip' }).click();
    await expect(guest.getByRole('heading', { name: 'Trip map' })).toBeVisible();
    await expect(guest.getByRole('heading', { name: 'River’s turn' })).toBeVisible();
    await guest.getByRole('button', { name: 'Find my marker' }).click();
    expect(await guest.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
    await expect(page.locator('#roads')).toBeVisible();
    await page.getByRole('button', { name: 'Roll die' }).click();
    await expect(guest.getByText(/Last roll: [1-6]/)).toBeVisible();

    await guest.reload();
    await expect(guest.getByText(/Ash \(you\) · ₹300/)).toBeVisible();
    await expect(guest.getByText(/Last roll: [1-6]/)).toBeVisible();
  } finally {
    await guestContext.close();
  }
});
