import { expect, test } from '@playwright/test';

test('homepage carousel shows framed photos with arrows on desktop only', async ({
  page,
}, testInfo) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const carousel = page.getByRole('region', {
    name: 'Completed work',
    exact: true,
  });
  const next = carousel.getByRole('button', { name: 'Next photo' });
  const previous = carousel.getByRole('button', { name: 'Previous photo' });
  const position = carousel.locator('[data-featured-position]');
  const width = testInfo.project.use.viewport?.width ?? 0;

  if (width < 1024) {
    await expect(next).toBeHidden();
    await expect(carousel.locator('.featured-caption').first()).toBeHidden();
    return;
  }

  await expect(carousel.locator('.featured-caption').first()).toBeVisible();
  await next.click();
  await expect(position).toHaveText('2 of 4');
  await previous.click();
  await previous.click();
  await expect(position).toHaveText('4 of 4');
  // A neighbouring photo comes to the front instead of opening its project.
  // The first photo now peeks out to the right of the fourth.
  const first = carousel.locator('[data-featured-slide]').first();
  const box = await first.boundingBox();
  await first.click({ position: { x: (box?.width ?? 0) - 24, y: 80 } });
  await expect(position).toHaveText('1 of 4');
  await expect(page).toHaveURL(/\/$/);
  await first.click();
  await expect(page).toHaveURL(/\/projects\/patio-and-paths\/$/);
});
