import { expect, test } from '@playwright/test';

test('service cards lead to dedicated service pages', async ({ page }) => {
  await page.goto('/');
  const services = page.locator('#services');
  await services.getByRole('link', { name: /Flooring/ }).click();
  await expect(page).toHaveURL(/\/services\/flooring\/$/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Flooring');
  await page.getByRole('link', { name: 'All services' }).click();
  await expect(page).toHaveURL(/#services$/);
});

test('service pages list the projects tagged with that service', async ({
  page,
}) => {
  await page.goto('/services/flooring/');
  const projects = page.locator('#service-projects');
  await expect(
    projects.getByRole('heading', { name: 'Flooring projects' }),
  ).toBeVisible();
  await expect(projects.getByRole('article')).toHaveCount(4);
  await page.getByRole('link', { name: /View flooring projects/ }).click();
  await expect(page).toHaveURL(/#service-projects$/);
  await projects.getByRole('link', { name: /Bathroom tiling/ }).click();
  await expect(page).toHaveURL(/\/projects\/bathroom-tiling\/$/);
  await page
    .getByRole('list', { name: 'Services in this project' })
    .getByRole('link', { name: 'Flooring' })
    .click();
  await expect(page).toHaveURL(/\/services\/flooring\/$/);
});

test('services without tagged projects point to the full portfolio', async ({
  page,
}) => {
  await page.goto('/services/plastering/');
  await expect(
    page.getByRole('link', { name: /View .* projects/ }),
  ).toHaveCount(0);
  await expect(
    page
      .locator('#service-projects')
      .getByRole('link', { name: 'all our projects' }),
  ).toBeVisible();
});
