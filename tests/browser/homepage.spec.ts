import { expect, test } from '@playwright/test';

test('homepage has the essential customer information', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
  await expect(page.getByRole('heading', { level: 1 })).toContainText(
    'General Building & Property Services',
  );
  await expect(page.locator('#services')).toBeVisible();
  await expect(page.locator('#projects')).toBeVisible();
  await expect(page.locator('#contact')).toBeVisible();
  await expect(page.locator('#service-area')).toContainText('15 miles');
  await expect(page.locator('#service-area img')).toBeVisible();
});

test('page fits the viewport and has a visible keyboard skip link', async ({
  page,
}) => {
  await page.goto('/');
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - window.innerWidth,
  );
  expect(overflow).toBeLessThanOrEqual(1);
  await page.keyboard.press('Tab');
  const skipLink = page.getByRole('link', { name: 'Skip to content' });
  await expect(skipLink).toBeFocused();
  await expect(skipLink).toBeInViewport();
  await page.keyboard.press('Enter');
  await expect(page.locator('#main')).toBeFocused();
});

test('services navigation resolves to a real section', async ({ page }) => {
  await page.goto('/');
  const servicesLink = page.locator('a[href="/#services"]:visible');
  if ((await servicesLink.count()) === 0) {
    await page.getByText('Menu', { exact: false }).first().click();
  }
  await servicesLink.first().click();
  await expect(page).toHaveURL(/#services$/);
  await expect(page.locator('#services')).toBeInViewport();
});

test('page is centred and still scrolls without a scrollbar gutter', async ({
  page,
}) => {
  await page.goto('/');
  const geometry = await page.evaluate(() => {
    const rect = document
      .querySelector('header .container')!
      .getBoundingClientRect();
    return {
      gutter: window.innerWidth - document.documentElement.clientWidth,
      balance: Math.abs(rect.left - (window.innerWidth - rect.right)),
    };
  });
  expect(geometry.gutter).toBeLessThanOrEqual(1);
  expect(geometry.balance).toBeLessThanOrEqual(1);
  await page.keyboard.press('End');
  await expect
    .poll(() => page.evaluate(() => window.scrollY))
    .toBeGreaterThan(0);
});

test('hero shows the title over the photos and leads to services, area and free quote', async ({
  page,
}) => {
  await page.goto('/');
  const hero = page.locator('section.hero');
  await expect(hero.getByRole('heading', { level: 1 })).toBeInViewport();
  await expect(
    hero.getByRole('region', { name: 'Completed work', exact: true }),
  ).toBeVisible();
  const cue = hero.getByRole('link', { name: /See what we do/ });
  await expect(cue).toHaveAttribute('href', '#services');
  const order = await page.evaluate(() =>
    ['services', 'service-area', 'contact'].map((id) =>
      Array.from(document.querySelectorAll('section[id]')).findIndex(
        (section) => section.id === id,
      ),
    ),
  );
  expect(order[0]).toBeLessThan(order[1]);
  expect(order[1]).toBeLessThan(order[2]);
  await expect(page.locator('#services')).toContainText(
    'Free site visit and quote',
  );
  const contact = page.locator('#contact');
  await expect(contact).toContainText(/site visit/i);
  await expect(contact).toContainText(/free quote/i);
});

test('homepage links to the full projects page', async ({ page }) => {
  await page.goto('/');
  const heroLink = page
    .locator('.hero')
    .getByRole('link', { name: 'See all our projects' });
  await expect(heroLink).toBeVisible();
  await expect(
    page.locator('footer').getByRole('link', { name: 'Our projects' }),
  ).toHaveAttribute('href', '/projects/');
  await heroLink.click();
  await expect(page).toHaveURL(/\/projects\/$/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    'Our projects',
  );
});
