import { expect, test } from '@playwright/test';

test('FAQ disclosures and honest review placeholder', async ({ page }) => {
  await page.goto('/');
  const faq = page.locator('#faq');
  await faq.getByText('Can I get a free quote?', { exact: true }).click();
  await expect(faq.getByText(/Yes, we offer free quotes/)).toBeVisible();
  const question = faq.getByText('How do I request a quote?', { exact: true });
  await question.click();
  await expect(faq.getByText(/Contact us with a description/)).toBeVisible();
  await question.click();
  await expect(
    faq.getByText(/Contact us with a description/),
  ).not.toBeVisible();
  await expect(page.locator('#reviews')).toContainText(
    'Verified customer reviews',
  );
});
