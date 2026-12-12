import { expect, test } from '@playwright/test';

test('homepage has the essential customer information', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
  await expect(page.getByRole('heading', { level: 1 })).toContainText(
    'General Building & Property Services',
  );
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
  const servicesLink = page.locator('a[href="/#services"]:visible');
  if ((await servicesLink.count()) === 0) {
    await page.getByText('Menu', { exact: false }).first().click();
  }
  await servicesLink.first().click();
  await expect(page).toHaveURL(/#services$/);
  await expect(page.locator('#services')).toBeInViewport();
});

test('page is centred and still scrolls without a scrollbar gutter', async ({
  page,
}) => {
  await page.goto('/');
  const geometry = await page.evaluate(() => {
    const rect = document
      .querySelector('header .container')!
      .getBoundingClientRect();
    return {
      gutter: window.innerWidth - document.documentElement.clientWidth,
      balance: Math.abs(rect.left - (window.innerWidth - rect.right)),
    };
  });
  expect(geometry.gutter).toBeLessThanOrEqual(1);
  expect(geometry.balance).toBeLessThanOrEqual(1);
  await page.keyboard.press('End');
  await expect
    .poll(() => page.evaluate(() => window.scrollY))
    .toBeGreaterThan(0);
});
