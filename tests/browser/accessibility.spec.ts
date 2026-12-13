import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test('homepage has no automated WCAG A or AA violations', async ({ page }) => {
  await page.goto('/');
  // The enquiry button starts disabled (faded) and the page script enables
  // it. Scanning while that switch happens can measure the faded colours
  // against the enabled state, so wait for the button to settle first.
  await expect(
    page.getByRole('button', { name: 'Send enquiry' }),
  ).toBeEnabled();
  const results = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze();
  expect(results.violations).toEqual([]);
});
