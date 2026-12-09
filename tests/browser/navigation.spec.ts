import { expect, test } from '@playwright/test';

test('navigation adapts to viewport and remains keyboard accessible', async ({
  page,
}) => {
  await page.goto('/');
  if ((page.viewportSize()?.width ?? 0) < 800) {
    await expect(page.locator('summary')).toBeVisible();
    await page.locator('summary').click();
    const nav = page.getByRole('navigation', { name: 'Mobile navigation' });
    await expect(nav).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(nav).not.toBeVisible();
    await expect(page.locator('summary')).toBeFocused();
    await page.locator('summary').click();
    await nav.getByRole('link', { name: 'Services' }).click();
    await expect(page).toHaveURL(/#services$/);
    await expect(nav).not.toBeVisible();
    await expect(
      page.getByRole('complementary', { name: 'Quick contact' }),
    ).toBeVisible();
  } else {
    await expect(
      page.getByRole('navigation', { name: 'Main navigation' }),
    ).toBeVisible();
    await expect(
      page.getByRole('complementary', { name: 'Quick contact' }),
    ).not.toBeVisible();
  }
});
