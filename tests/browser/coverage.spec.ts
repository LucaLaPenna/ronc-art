import { expect, test } from '@playwright/test';

test('postcode checker and disclosure show indicative coverage', async ({
  page,
}) => {
  await page.goto('/');
  const coverage = page.locator('#service-area');
  await coverage.getByLabel('Check your postcode').fill('CB2 1AA');
  await coverage.getByRole('button', { name: 'Check' }).click();
  await expect(coverage.getByRole('status')).toContainText('within or near');
  await coverage
    .locator('summary')
    .filter({ hasText: 'View postcode districts' })
    .click();
  await expect(coverage.locator('img')).toHaveAttribute(
    'src',
    '/images/service-area.webp',
  );
  await expect(coverage.getByText('CB24', { exact: true })).toBeVisible();
});
