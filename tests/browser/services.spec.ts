import { expect, test } from '@playwright/test';

test('service cards lead to dedicated service pages', async ({ page }) => {
  await page.goto('/');
  const services = page.locator('#services');
  await services.getByRole('link', { name: /Flooring/ }).click();
  await expect(page).toHaveURL(/\/services\/flooring\/$/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Flooring');
  await page.getByRole('link', { name: 'All services' }).click();
  await expect(page).toHaveURL(/#services$/);
});
