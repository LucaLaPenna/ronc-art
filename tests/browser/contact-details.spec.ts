import { expect, test } from '@playwright/test';

test('supplied logo and contact links render locally', async ({ page }) => {
  await page.goto('/');
  const logo = page.locator('header img');
  await expect(logo).toBeVisible();
  const width = await logo.evaluate(
    (img: HTMLImageElement) => img.naturalWidth,
  );
  expect(width).toBeGreaterThanOrEqual(64);
  const contact = page.locator('#contact');
  await expect(contact.locator('a[href="tel:+447753174676"]')).toBeVisible();
  await expect(contact.locator('a[href="tel:+447935809176"]')).toBeVisible();
  const email = contact.locator('a[href="mailto:Info@ronc-art.co.uk"]');
  await expect(email).toBeVisible();
  const profiles = [
    ['Instagram', 'https://www.instagram.com/ronc_art2/'],
    ['TikTok', 'https://www.tiktok.com/@giusepperonca7'],
  ];
  const social = page.getByRole('region', { name: 'Follow our work.' });
  const footer = page.getByRole('contentinfo');
  for (const [name, href] of profiles) {
    await expect(
      social.getByRole('link', { name: new RegExp(`^${name}`) }),
    ).toHaveAttribute('href', href);
    await expect(
      footer.getByRole('link', { name: `Ronc Art on ${name}` }),
    ).toHaveAttribute('href', href);
  }
  await expect(footer).not.toContainText('Development preview');
});
