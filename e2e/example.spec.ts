import { test, expect } from '@playwright/test';

test('carga la home', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveTitle(/Features/i);
});
