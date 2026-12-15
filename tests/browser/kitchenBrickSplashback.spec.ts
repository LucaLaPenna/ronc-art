import { expect, test } from '@playwright/test';

test('the brick-style kitchen splashback shows its single video', async ({
  page,
}) => {
  await page.goto('/projects/');
  const indoor = page.getByRole('region', { name: 'Indoor projects' });
  const card = indoor.getByRole('link', {
    name: /Kitchen brick-style splashback/,
  });
  await expect(card.getByRole('img')).toHaveAttribute(
    'src',
    /007-kitchen-tiling\/after\/kitchen-splashback-finished\.webp$/,
  );
  await card.click();
  await expect(page).toHaveURL(/\/projects\/kitchen-brick-style-splashback\/$/);
  const gallery = page.getByRole('region', {
    name: 'Project gallery',
    exact: true,
  });
  await expect(gallery.locator('video')).toHaveCount(1);
});
