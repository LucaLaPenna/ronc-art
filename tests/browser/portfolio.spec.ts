import { expect, test } from '@playwright/test';

test('portfolio overview links to the real patio project', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('link', { name: 'View portfolio' }).click();
  await expect(page).toHaveURL(/\/projects\/$/);
  await page.getByRole('link', { name: /Patio and side paths/ }).click();
  await expect(page).toHaveURL(/\/projects\/patio-and-paths\/$/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    'Patio and side paths',
  );
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth,
    ),
  ).toBe(false);
});

test('project photos and silent videos are browsable without downloading video on arrival', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const videoRequests: string[] = [];
  page.on('request', (request) => {
    if (request.url().includes('.mp4')) videoRequests.push(request.url());
  });
  await page.goto('/projects/patio-and-paths/');
  const gallery = page.getByRole('region', {
    name: 'Project gallery',
    exact: true,
  });
  await expect(gallery.getByRole('status')).toHaveText('1 of 7');
  expect(videoRequests).toHaveLength(0);
  const next = gallery.getByRole('button', { name: 'Next photo or video' });
  for (let slide = 2; slide <= 6; slide++) {
    await next.click();
    await expect(gallery.getByRole('status')).toHaveText(slide + ' of 7');
  }
  const video = gallery.locator('video').first();
  await expect(video).toHaveAttribute('preload', 'none');
  await expect(video).not.toHaveAttribute('autoplay');
  await video.evaluate((element) => (element as HTMLVideoElement).play());
  await expect
    .poll(() =>
      video.evaluate((element) => (element as HTMLVideoElement).currentTime),
    )
    .toBeGreaterThan(0);
  await next.click();
  await expect(gallery.getByRole('status')).toHaveText('7 of 7');
  await expect
    .poll(() =>
      video.evaluate((element) => (element as HTMLVideoElement).paused),
    )
    .toBe(true);
  const track = page.getByRole('region', {
    name: 'Project photos and videos',
    exact: true,
  });
  await track.focus();
  await track.press('Home');
  await expect(gallery.getByRole('status')).toHaveText('1 of 7');
});

test('homepage photo carousel respects reduced motion and manual overrides', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const carousel = page.getByRole('region', {
    name: 'Completed work',
    exact: true,
  });
  await expect(
    carousel.getByRole('button', { name: 'Play slideshow', exact: true }),
  ).toBeVisible();
  await carousel.getByRole('button', { name: 'Next project photo' }).click();
  await expect(carousel.locator('[data-featured-position]')).toHaveText(
    '2 of 2',
  );
  await expect(
    carousel.getByRole('button', { name: 'Play slideshow', exact: true }),
  ).toBeVisible();
  await carousel.locator('[data-featured-slide]').nth(1).click();
  await expect(page).toHaveURL(/\/projects\/patio-and-paths\/$/);
});

test('homepage carousel advances automatically then stays paused after manual navigation', async ({
  page,
}) => {
  await page.clock.install();
  await page.goto('/');
  await page.mouse.move(0, 0);
  const carousel = page.getByRole('region', {
    name: 'Completed work',
    exact: true,
  });
  await expect(
    carousel.getByRole('button', { name: 'Pause slideshow', exact: true }),
  ).toBeVisible();
  await page.clock.runFor(7200);
  await expect(carousel.locator('[data-featured-position]')).toHaveText(
    '2 of 2',
  );
  await carousel.getByRole('button', { name: 'Next project photo' }).click();
  await page.clock.runFor(1200);
  await expect(carousel.locator('[data-featured-position]')).toHaveText(
    '1 of 2',
  );
  await page.mouse.move(0, 0);
  await page.clock.runFor(13000);
  await expect(carousel.locator('[data-featured-position]')).toHaveText(
    '1 of 2',
  );
  await expect(
    carousel.getByRole('button', { name: 'Play slideshow', exact: true }),
  ).toBeVisible();
});
