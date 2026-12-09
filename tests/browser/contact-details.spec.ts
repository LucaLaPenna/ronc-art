import { expect, test } from '@playwright/test';

test('supplied logo and contact links render locally', async ({ page }) => {
  await page.goto('/');
  const logo = page
    .getByRole('link', { name: 'Ronc Art home' })
    .locator('img');
  await expect(logo).toBeVisible();
  expect(await logo.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBe(
    240,
  );
  const contact = page.locator('#contact');
  await expect(contact.locator('a[href="tel:+447753174676"]')).toBeVisible();
  await expect(contact.locator('a[href="tel:+447935809176"]')).toBeVisible();
  await expect(
    contact.locator('a[href="mailto:Info@ronc-art.co.uk"]'),
  ).toBeVisible();
  await expect(page.getByRole('link', { name: 'Instagram' })).toHaveAttribute(
    'href',
    'https://www.instagram.com/ronc_art2/',
  );
  await expect(page.getByRole('link', { name: 'TikTok' })).toHaveAttribute(
    'href',
    'https://www.tiktok.com/@giusepperonca7',
  );
});
