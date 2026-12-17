import { afterEach, describe, expect, it, vi } from 'vitest';
import { coverPhoto, projects, servicePhoto } from '../../src/data/projects';
import { projectMedia } from '../../src/data/projectMedia';
import { services } from '../../src/data/services';

describe('approved portfolio content', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.resetModules();
  });
  it('includes the patio cover, before photographs and playable local videos', () => {
    const patio = projects.find(
      (project) => project.slug === 'patio-and-paths',
    );
    expect(patio).toBeDefined();
    expect(patio && coverPhoto(patio)?.src).toBe(
      '/outdoor/001-patio/after/patio-finished.webp',
    );
    expect(
      patio?.photos.filter((photo) => photo.alt.includes('before')).length,
    ).toBe(3);
    expect(patio?.videos).toHaveLength(2);
    for (const video of patio?.videos ?? []) {
      expect(video.src).toMatch(
        /^\/outdoor\/001-patio\/after\/[a-z0-9-]+\.mp4$/,
      );
      expect(video.poster).toMatch(
        /^\/outdoor\/001-patio\/after\/[a-z-]+\.webp$/,
      );
      expect(video.description.length).toBeGreaterThan(0);
    }
  });
  it('lists the bathroom tiling project under indoor projects with its videos', () => {
    const bathroom = projects.find(
      (project) => project.slug === 'bathroom-tiling',
    );
    expect(bathroom?.category).toBe('Indoor');
    expect(bathroom && coverPhoto(bathroom)?.src).toBe(
      '/indoor/001-bathroom-tiling/after/shower-room-finished.webp',
    );
    expect(bathroom?.photos).toHaveLength(5);
    expect(bathroom?.videos).toHaveLength(2);
    for (const video of bathroom?.videos ?? []) {
      expect(video.src).toMatch(
        /^\/indoor\/001-bathroom-tiling\/(before|after)\/[a-z0-9-]+\.mp4$/,
      );
      expect(video.description.length).toBeGreaterThan(0);
    }
  });
  it('places the second patio project during-work video between before and after', () => {
    const patio = projects.find(
      (project) => project.slug === 'garden-patio-and-side-path',
    );
    expect(patio?.category).toBe('Outdoor');
    expect(patio && coverPhoto(patio)?.src).toBe(
      '/outdoor/002-patio/after/patio-finished.webp',
    );
    const sources = patio
      ? projectMedia(patio).map((item) =>
          item.kind === 'photo' ? item.photo.src : item.video.src,
        )
      : [];
    expect(sources).toHaveLength(10);
    expect(sources[5]).toBe(
      '/outdoor/002-patio/during/patio-slabs-being-laid-v2.mp4',
    );
    expect(sources[6]).toMatch(/\/after\/.+\.webp$/);
    expect(sources[9]).toBe(
      '/outdoor/002-patio/after/patio-and-path-walkthrough-v2.mp4',
    );
  });
  it('places the kitchen tiling during-work video between before and after', () => {
    const kitchen = projects.find(
      (project) => project.slug === 'kitchen-splashback-tiling',
    );
    expect(kitchen?.category).toBe('Indoor');
    expect(kitchen?.services).toEqual(['tiling']);
    const sources = kitchen
      ? projectMedia(kitchen).map((item) =>
          item.kind === 'photo' ? item.photo.src : item.video.src,
        )
      : [];
    expect(sources).toEqual([
      '/indoor/002-kitchen-tiling/before/splashback-stripped.webp',
      '/indoor/002-kitchen-tiling/during/splashback-tiling.mp4',
      '/indoor/002-kitchen-tiling/after/hob-splashback-finished.webp',
      '/indoor/002-kitchen-tiling/after/sink-splashback-finished.webp',
    ]);
  });
  it('keeps finished-work videos after the photographs', () => {
    for (const project of projects) {
      const kinds = projectMedia(project).map((item) => item.kind);
      const afterVideos = (project.videos ?? []).filter(
        (video) => !video.src.includes('/during/'),
      ).length;
      expect(kinds.slice(kinds.length - afterVideos)).toEqual(
        Array(afterVideos).fill('video'),
      );
    }
  });
  it('prefixes media with the configured CDN base URL', async () => {
    vi.stubEnv('PUBLIC_MEDIA_BASE_URL', 'https://media.example.net/');
    vi.resetModules();
    const { projects: cdnProjects } = await import('../../src/data/projects');
    const patio = cdnProjects.find(
      (project) => project.slug === 'patio-and-paths',
    );
    expect(patio && coverPhoto(patio)?.src).toBe(
      'https://media.example.net/outdoor/001-patio/after/patio-finished.webp',
    );
    for (const video of patio?.videos ?? []) {
      expect(video.src).toMatch(
        /^https:\/\/media\.example\.net\/outdoor\/001-patio\/after\/[a-z0-9-]+\.mp4$/,
      );
    }
  });
  it('orders gallery photographs before, during, then after the work', () => {
    const stages = ['before', 'during', 'after'];
    for (const project of projects) {
      const order = project.photos.map((photo) =>
        stages.findIndex((stage) => photo.src.includes(`/${stage}/`)),
      );
      expect(order).not.toContain(-1);
      expect(order).toEqual([...order].sort((a, b) => a - b));
    }
  });
  it('shows the video-only bathroom renovation with a poster frame cover', () => {
    const bathroom = projects.find(
      (project) => project.slug === 'bathroom-renovation',
    );
    expect(bathroom?.category).toBe('Indoor');
    expect(bathroom?.photos).toHaveLength(0);
    expect(bathroom && coverPhoto(bathroom)?.src).toBe(
      '/indoor/003-bathroom-renovation/after/bathroom-finished.webp',
    );
    const sources = bathroom
      ? projectMedia(bathroom).map((item) =>
          item.kind === 'photo' ? item.photo.src : item.video.src,
        )
      : [];
    expect(sources).toEqual([
      '/indoor/003-bathroom-renovation/before/bathroom-before.mp4',
      '/indoor/003-bathroom-renovation/after/bathroom-walkthrough.mp4',
    ]);
  });
  it('keeps the full bathroom renovation as one video with a poster frame cover', () => {
    const bathroom = projects.find(
      (project) => project.slug === 'full-bathroom-renovation',
    );
    expect(bathroom?.category).toBe('Indoor');
    expect(bathroom?.photos).toHaveLength(0);
    expect(bathroom && coverPhoto(bathroom)?.src).toBe(
      '/indoor/004-bathroom-renovation/after/bathroom-finished-enhanced.webp',
    );
    const sources = bathroom
      ? projectMedia(bathroom).map((item) =>
          item.kind === 'photo' ? item.photo.src : item.video.src,
        )
      : [];
    expect(sources).toEqual([
      '/indoor/004-bathroom-renovation/after/bathroom-before-and-after-v2.mp4',
    ]);
  });
  it('shows the brick-style kitchen splashback as one video, off the carousel', () => {
    const kitchen = projects.find(
      (project) => project.slug === 'kitchen-brick-style-splashback',
    );
    expect(kitchen?.category).toBe('Indoor');
    expect(kitchen?.services).toEqual(['tiling']);
    expect(kitchen?.homepageCarousel).toBe(false);
    expect(kitchen && coverPhoto(kitchen)?.src).toBe(
      '/indoor/007-kitchen-tiling/after/kitchen-splashback-finished.webp',
    );
    const sources = kitchen
      ? projectMedia(kitchen).map((item) =>
          item.kind === 'photo' ? item.photo.src : item.video.src,
        )
      : [];
    expect(sources).toEqual([
      '/indoor/007-kitchen-tiling/after/kitchen-splashback-walkthrough.mp4',
    ]);
  });
  it('uses the full bathroom cover frame for the General building card', () => {
    const generalBuilding = services.find(
      (service) => service.slug === 'general-building',
    );
    expect(generalBuilding && servicePhoto(generalBuilding)?.src).toBe(
      '/indoor/004-bathroom-renovation/after/bathroom-finished-enhanced.webp',
    );
  });
  it('shows the staircase video after the before and after photos', () => {
    const stairs = projects.find(
      (project) => project.slug === 'stairs-renovation',
    );
    expect(stairs?.category).toBe('Indoor');
    expect(stairs?.services).toEqual(['tiling', 'painting-decorating']);
    expect(stairs && coverPhoto(stairs)?.src).toBe(
      '/indoor/005-stairs-renovation/after/stairs-finished.webp',
    );
    const sources = stairs
      ? projectMedia(stairs).map((item) =>
          item.kind === 'photo' ? item.photo.src : item.video.src,
        )
      : [];
    expect(sources).toEqual([
      '/indoor/005-stairs-renovation/before/stairs-stripped.webp',
      '/indoor/005-stairs-renovation/after/stairs-finished.webp',
      '/indoor/005-stairs-renovation/during/stairs-tiling-v2.mp4',
    ]);
  });
  it('uses unique URL-safe project slugs', () => {
    const slugs = projects.map((project) => project.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const slug of slugs) {
      expect(slug).toMatch(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
    }
  });

  it('uses local photographs with dimensions and alt text', () => {
    for (const project of projects) {
      // A video-only project has no photographs but needs a card cover.
      const photos = [...project.photos];
      if (project.videoCover) photos.push(project.videoCover);
      expect(photos.length).toBeGreaterThan(0);
      if (project.comparison) {
        photos.push(project.comparison.before, project.comparison.after);
      }
      for (const photo of photos) {
        expect(photo.src).toMatch(
          /^\/(?:indoor|outdoor)\/[a-zA-Z0-9/_-]+\.(webp|avif|jpg|jpeg|png)$/,
        );
        expect(photo.alt.trim()).not.toBe('');
        expect(photo.width).toBeGreaterThan(0);
        expect(photo.height).toBeGreaterThan(0);
      }
    }
  });
  it('tags every project with at least one listed service', () => {
    const slugs = services.map((service) => service.slug as string);
    for (const project of projects) {
      expect(project.services.length).toBeGreaterThan(0);
      for (const service of project.services) {
        expect(slugs).toContain(service);
      }
    }
  });
});
