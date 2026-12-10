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

test('postcode checker and map align with the mobile content column', async ({
  page,
}) => {
  for (const width of [320, 375, 390, 430, 768, 1280]) {
    await page.setViewportSize({ width, height: 850 });
    await page.goto('/');
    const bounds = await page.locator('#service-area').evaluate((section) => {
      const container = section
        .querySelector('.container')!
        .getBoundingClientRect();
      const selectors = [
        '.coverage-grid > div',
        '.checker',
        '.input-row',
        '#coverage-postcode',
        '.input-row button',
        'figure',
        'figure img',
        'figcaption',
      ];
      return selectors.map((selector) => {
        const rect = section.querySelector(selector)!.getBoundingClientRect();
        return {
          selector,
          left: rect.left,
          right: rect.right,
          containerLeft: container.left,
          containerRight: container.right,
        };
      });
    });
    for (const item of bounds) {
      expect(
        item.left,
        `${width}px: ${item.selector} left`,
      ).toBeGreaterThanOrEqual(item.containerLeft - 1);
      expect(
        item.right,
        `${width}px: ${item.selector} right`,
      ).toBeLessThanOrEqual(item.containerRight + 1);
    }
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(width + 1);
  }
});
