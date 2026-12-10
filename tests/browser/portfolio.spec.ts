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

test('comparison and portfolio controls work independently', async ({
  page,
}) => {
  await page.goto('/');
  const track = page.locator('#project-track');
  const section = page.locator('#transformations');
  await expect(
    section.getByRole('heading', { name: 'From before to after.' }),
  ).toBeVisible();
  await expect(track.locator('input[type=range]')).toHaveCount(0);
  const comparison = section.locator('#concept-comparison');
  await comparison.focus();
  const initialScroll = await track.evaluate((element) => element.scrollLeft);
  await comparison.press('End');
  await expect(comparison).toHaveAttribute('aria-valuetext', '100% before');
  expect(
    Math.abs(
      (await track.evaluate((element) => element.scrollLeft)) - initialScroll,
    ),
  ).toBeLessThanOrEqual(2);
  await page.getByRole('button', { name: 'Next project' }).click();
  await expect
    .poll(() => track.evaluate((element) => element.scrollLeft))
    .toBeGreaterThan(20);
});
