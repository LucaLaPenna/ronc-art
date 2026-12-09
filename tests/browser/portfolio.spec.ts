import { expect, test } from '@playwright/test';

test('portfolio overview is reachable and responsive', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('link', { name: 'View portfolio' }).click();
  await expect(page).toHaveURL(/\/projects\/$/);
  await expect(
    page.getByRole('heading', { name: 'Our projects', level: 1 }),
  ).toBeVisible();
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth > window.innerWidth,
  );
  expect(overflow).toBe(false);
});
