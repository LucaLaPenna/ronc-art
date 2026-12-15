import { expect, test } from '@playwright/test';

test('portfolio overview links to the real patio project', async ({ page }) => {
  await page.goto('/');
  await page.goto('/projects/');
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

test('the bathroom tiling project is listed under indoor projects', async ({
  page,
}) => {
  await page.goto('/projects/');
  const indoor = page.getByRole('region', { name: 'Indoor projects' });
  await indoor
    .getByRole('link', { name: /Bathroom tiling, bath to shower/ })
    .click();
  await expect(page).toHaveURL(/\/projects\/bathroom-tiling\/$/);
  const gallery = page.getByRole('region', {
    name: 'Project gallery',
    exact: true,
  });
  await expect(gallery.getByRole('status')).toHaveText('1 of 7');
});

test('the video-only bathroom renovation shows its two videos', async ({
  page,
}) => {
  await page.goto('/projects/');
  const indoor = page.getByRole('region', { name: 'Indoor projects' });
  const card = indoor.getByRole('link', { name: /Bathroom renovation/ });
  await expect(card.getByRole('img')).toHaveAttribute(
    'src',
    /003-bathroom-renovation\/after\/bathroom-finished\.webp$/,
  );
  await card.click();
  await expect(page).toHaveURL(/\/projects\/bathroom-renovation\/$/);
  const gallery = page.getByRole('region', {
    name: 'Project gallery',
    exact: true,
  });
  await expect(gallery.getByRole('status')).toHaveText('1 of 2');
});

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

test('the second patio project shows its during-work video between before and after', async ({
  page,
}) => {
  await page.goto('/projects/');
  const outdoor = page.getByRole('region', { name: 'Outdoor projects' });
  await outdoor
    .getByRole('link', { name: /Garden patio and side path/ })
    .click();
  await expect(page).toHaveURL(/\/projects\/garden-patio-and-side-path\/$/);
  const gallery = page.getByRole('region', {
    name: 'Project gallery',
    exact: true,
  });
  await expect(gallery.getByRole('status')).toHaveText('1 of 10');
  await expect(
    gallery.getByRole('group', { name: '6 of 10: video' }),
  ).toBeAttached();
  await expect(
    gallery.getByRole('group', { name: '7 of 10: photograph' }),
  ).toBeAttached();
});

test('project photos and videos are browsable without downloading video on arrival', async ({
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
  await expect(gallery.locator('video source[src]')).toHaveCount(0);
  expect(videoRequests).toHaveLength(0);
  // Thumbnails work on every device; the arrows only show on hover.
  const showSlide = (slide: number) =>
    gallery
      .getByRole('button', { name: new RegExp(`^${slide} of 7:`) })
      .click();
  for (let slide = 2; slide <= 6; slide++) {
    await showSlide(slide);
    await expect(gallery.getByRole('status')).toHaveText(slide + ' of 7');
  }
  const video = gallery.locator('video').first();
  await expect(video).toHaveAttribute('preload', 'none');
  await expect(video).not.toHaveAttribute('autoplay');
  await expect(video.locator('source')).toHaveAttribute('data-src', /\.mp4$/);
  expect(videoRequests).toHaveLength(0);
  await expect
    .poll(() =>
      video.evaluate((element) => (element as HTMLVideoElement).paused),
    )
    .toBe(true);
  // With reduced motion the video waits for the visitor to press Play.
  const slide = gallery.getByRole('group', {
    name: '6 of 7: video',
    exact: true,
  });
  await slide.getByRole('button', { name: 'Play', exact: true }).click();
  await expect(video.locator('source')).toHaveAttribute('src', /\.mp4$/);
  await expect(gallery.locator('video source[src]')).toHaveCount(1);
  await expect(slide.getByRole('button', { name: 'Pause' })).toBeVisible();
  await expect(
    slide.getByRole('button', { name: 'Back 10 seconds' }),
  ).toBeVisible();
  await expect(
    slide.getByRole('button', { name: 'Forward 10 seconds' }),
  ).toBeVisible();
  await expect(
    slide.getByRole('slider', { name: 'Video position' }),
  ).toBeVisible();
  await showSlide(7);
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

test('gallery arrows appear on the photo when hovered', async ({
  page,
}, testInfo) => {
  await page.goto('/projects/patio-and-paths/');
  const gallery = page.getByRole('region', {
    name: 'Project gallery',
    exact: true,
  });
  await expect(
    gallery.getByRole('heading', { name: 'Photos and videos' }),
  ).toHaveCount(0);
  const next = gallery.getByRole('button', { name: 'Next photo or video' });
  if (testInfo.project.use.hasTouch) {
    // Touch screens swipe or use the thumbnails instead.
    await expect(next).toBeHidden();
    return;
  }
  await expect(next).toHaveCSS('opacity', '0');
  await gallery.locator('.media-stage').hover();
  await expect(next).toHaveCSS('opacity', '1');
  await next.click();
  await expect(gallery.getByRole('status')).toHaveText('2 of 7');
  await expect(
    gallery.getByRole('button', { name: 'Previous photo or video' }),
  ).toBeVisible();
});

test('project videos start when shown and pause when tapped', async ({
  page,
}) => {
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
  await gallery.getByRole('button', { name: /^6 of 7: Video/ }).click();
  await expect(gallery.getByRole('status')).toHaveText('6 of 7');
  const slide = gallery.getByRole('group', {
    name: '6 of 7: video',
    exact: true,
  });
  const video = slide.locator('video');
  // Shown without a Play button: the source is attached and playback starts.
  await expect(video.locator('source')).toHaveAttribute('src', /\.mp4$/);
  await expect(slide.locator('[data-project-video]')).toHaveAttribute(
    'data-state',
    /playing|paused/,
  );
  await slide.locator('[data-project-video]').evaluate((player) => {
    player.dataset.state = 'playing';
  });
  await video.click();
  await expect(slide.locator('[data-project-video]')).toHaveAttribute(
    'data-state',
    'paused',
  );
  await expect(slide.getByRole('button', { name: 'Play' })).toBeVisible();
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
  await carousel.getByRole('button', { name: /photo 2/i }).click();
  await expect(carousel.locator('[data-featured-position]')).toHaveText(
    '2 of 5',
  );
  await carousel.locator('[data-featured-slide]').nth(1).click();
  await expect(page).toHaveURL(/\/projects\/patio-and-paths\/$/);
});

test('homepage carousel advances every 6 seconds then stops after manual navigation', async ({
  page,
}) => {
  await page.clock.install();
  await page.goto('/');
  await page.mouse.move(0, 0);
  const carousel = page.getByRole('region', {
    name: 'Completed work',
    exact: true,
  });
  const position = carousel.locator('[data-featured-position]');
  await page.clock.runFor(4_000);
  await expect(position).toHaveText('1 of 5');
  await page.clock.runFor(3_000);
  await expect(position).toHaveText('2 of 5');
  await carousel.getByRole('button', { name: /photo 1$/ }).click();
  await page.clock.runFor(1200);
  await expect(position).toHaveText('1 of 5');
  await page.mouse.move(0, 0);
  await page.clock.runFor(62_000);
  await expect(position).toHaveText('1 of 5');
  await expect(
    carousel.getByRole('button', { name: /slideshow/i }),
  ).toHaveCount(0);
});

test('homepage carousel keeps rotating while the visitor scrolls the page', async ({
  page,
}) => {
  await page.clock.install();
  await page.goto('/');
  await page.mouse.move(0, 0);
  const position = page
    .getByRole('region', { name: 'Completed work', exact: true })
    .locator('[data-featured-position]');
  await page.evaluate(() => window.scrollTo(0, 400));
  // Keep the pointer off the photos, since hovering pauses rotation.
  const viewport = page.viewportSize()!;
  await page.mouse.move(viewport.width - 1, viewport.height - 1);
  await page.clock.runFor(7_000);
  await expect(position).toHaveText('2 of 5');
});
