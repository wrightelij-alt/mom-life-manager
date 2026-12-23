import { test, expect } from '@playwright/test';

test('without Firebase configuration the app fails closed and fits the viewport', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Life Manager' })).toBeVisible();
  await expect(page.getByText('Setup incomplete.')).toBeVisible();
  await expect(page.getByText('No personal data should be entered.')).toBeVisible();
  await expect(page.getByRole('button', { name: /sign in|add record|delete/i })).toHaveCount(0);
  const sizes = await page.evaluate(() => ({ width: document.documentElement.clientWidth, scrollWidth: document.documentElement.scrollWidth }));
  expect(sizes.scrollWidth).toBeLessThanOrEqual(sizes.width);
  expect(errors).toEqual([]);
});

test('offline warning is visible and clears on reconnect', async ({ page, context }) => {
  await page.goto('/');
  await context.setOffline(true);
  await expect(page.getByRole('status').filter({ hasText: 'You appear to be offline' })).toBeVisible();
  await context.setOffline(false);
  await expect(page.getByText('You appear to be offline')).toHaveCount(0);
});
