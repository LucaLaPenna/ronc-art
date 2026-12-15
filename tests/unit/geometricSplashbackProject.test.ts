import { describe, expect, it } from 'vitest';
import { coverPhoto, projects } from '../../src/data/projects';
import { projectMedia } from '../../src/data/projectMedia';

describe('geometric tile kitchen splashback project', () => {
  const splashback = projects.find(
    (project) => project.slug === 'geometric-kitchen-splashback',
  );

  it('is an indoor tiling project kept out of the homepage carousel', () => {
    expect(splashback?.category).toBe('Indoor');
    expect(splashback?.services).toEqual(['tiling']);
    expect(splashback?.homepageCarousel).toBe(false);
  });

  it('shows its single video, with a frame from it as the card cover', () => {
    expect(splashback?.photos).toHaveLength(0);
    expect(splashback && coverPhoto(splashback)?.src).toBe(
      '/indoor/006-kitchen-splashback/after/splashback-finished.webp',
    );
    const sources = splashback
      ? projectMedia(splashback).map((item) =>
          item.kind === 'photo' ? item.photo.src : item.video.src,
        )
      : [];
    expect(sources).toEqual([
      '/indoor/006-kitchen-splashback/after/splashback-finished.mp4',
    ]);
  });
});
