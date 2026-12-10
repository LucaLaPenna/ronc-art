import { expect, test } from '@playwright/test';

test('service cards lead to dedicated service pages', async ({ page }) => {
  await page.goto('/');
  const services = page.locator('#services');
  await services.getByRole('link', { name: /Venetian plaster/ }).click();
  await expect(page).toHaveURL(/\/services\/venetian-plaster\/$/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    'Venetian plaster',
  );
  await page.getByRole('link', { name: 'All services' }).click();
  await expect(page).toHaveURL(/#services$/);
});
