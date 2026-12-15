import { expect, test } from '@playwright/test';

test('the full bathroom renovation shows its single video', async ({
  page,
}) => {
  await page.goto('/projects/');
  const indoor = page.getByRole('region', { name: 'Indoor projects' });
  const card = indoor.getByRole('link', { name: /Full bathroom renovation/ });
  await expect(card.getByRole('img')).toHaveAttribute(
    'src',
    /004-bathroom-renovation\/after\/bathroom-finished-enhanced\.webp$/,
  );
  await card.click();
  await expect(page).toHaveURL(/\/projects\/full-bathroom-renovation\/$/);
  const gallery = page.getByRole('region', {
    name: 'Project gallery',
    exact: true,
  });
  await expect(gallery.locator('video')).toHaveCount(1);
});

test('the staircase renovation shows its during-work video second', async ({
  page,
}) => {
  await page.goto('/projects/');
  const indoor = page.getByRole('region', { name: 'Indoor projects' });
  await indoor.getByRole('link', { name: /Staircase renovation/ }).click();
  await expect(page).toHaveURL(/\/projects\/stairs-renovation\/$/);
  const gallery = page.getByRole('region', {
    name: 'Project gallery',
    exact: true,
  });
  await expect(gallery.getByRole('status')).toHaveText('1 of 3');
  await expect(
    gallery.getByRole('group', { name: '2 of 3: video' }),
  ).toBeAttached();
});
