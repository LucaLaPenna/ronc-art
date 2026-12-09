import { expect, test } from '@playwright/test';

test('legal pages are reachable and preview is not indexable', async ({
  page,
}) => {
  await page.goto('/');
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
    'content',
    'noindex, nofollow',
  );
  for (const [label, path] of [
    ['Privacy notice', '/privacy/'],
    ['Cookies', '/cookies/'],
    ['Business information', '/business-information/'],
  ]) {
    await page.getByRole('link', { name: label, exact: true }).click();
    await expect(page).toHaveURL(new RegExp(path + '$'));
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  }
});
