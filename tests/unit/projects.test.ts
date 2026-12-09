import { describe, expect, it } from 'vitest';
import { projects } from '../../src/data/projects';

describe('approved portfolio content', () => {
  it('uses unique URL-safe project slugs', () => {
    const slugs = projects.map((project) => project.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const slug of slugs) {
      expect(slug).toMatch(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
    }
  });

  it('uses local photographs with dimensions and alt text', () => {
    for (const project of projects) {
      expect(project.photos.length).toBeGreaterThan(0);
      const photos = [...project.photos];
      if (project.comparison) {
        photos.push(project.comparison.before, project.comparison.after);
      }
      for (const photo of photos) {
        expect(photo.src).toMatch(
          /^\/images\/projects\/[a-zA-Z0-9/_-]+\.(webp|avif|jpg|jpeg|png)$/,
        );
        expect(photo.alt.trim()).not.toBe('');
        expect(photo.width).toBeGreaterThan(0);
        expect(photo.height).toBeGreaterThan(0);
      }
    }
  });
});
