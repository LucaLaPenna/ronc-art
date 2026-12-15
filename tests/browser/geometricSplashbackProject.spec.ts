import { expect, test } from '@playwright/test';

test('the geometric splashback project shows its single video', async ({
  page,
}) => {
  await page.goto('/projects/');
  const indoor = page.getByRole('region', { name: 'Indoor projects' });
  const card = indoor.getByRole('link', {
    name: /Geometric tile kitchen splashback/,
  });
  await expect(card.getByRole('img')).toHaveAttribute(
    'src',
    /006-kitchen-splashback\/after\/splashback-finished\.webp$/,
  );
  await card.click();
  await expect(page).toHaveURL(/\/projects\/geometric-kitchen-splashback\/$/);
  const gallery = page.getByRole('region', {
    name: 'Project gallery',
    exact: true,
  });
  await expect(gallery.locator('video')).toHaveCount(1);
});

test('the tiling service page lists the geometric splashback', async ({
  page,
}) => {
  await page.goto('/services/tiling/');
  await expect(
    page.getByRole('link', { name: /Geometric tile kitchen splashback/ }),
  ).toBeVisible();
});
