import { expect, test } from '@playwright/test';

test('homepage has the essential customer information', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
  await expect(page.getByRole('heading', { level: 1 })).toContainText(
    'Spaces made extraordinary.',
  );
  await expect(page.locator('#about')).toBeVisible();
  await expect(page.locator('#services')).toBeVisible();
  await expect(page.locator('#projects')).toBeVisible();
  await expect(page.locator('#contact')).toBeVisible();
  await expect(page.locator('#service-area')).toContainText('15 miles');
  await expect(page.locator('#service-area img')).toBeVisible();
});

test('page fits the viewport and has a visible keyboard skip link', async ({
  page,
}) => {
  await page.goto('/');
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - window.innerWidth,
  );
  expect(overflow).toBeLessThanOrEqual(1);
  await page.keyboard.press('Tab');
  const skipLink = page.getByRole('link', { name: 'Skip to content' });
  await expect(skipLink).toBeFocused();
  await expect(skipLink).toBeInViewport();
  await page.keyboard.press('Enter');
  await expect(page.locator('#main')).toBeFocused();
});

test('services navigation resolves to a real section', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('link', { name: 'Explore our services' }).click();
  await expect(page).toHaveURL(/#services$/);
  await expect(page.locator('#services')).toBeInViewport();
});
