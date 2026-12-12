import { test } from 'node:test';
import assert from 'node:assert/strict';

const directive = (config, name) =>
  config.security.csp.directives.find((value) => value.startsWith(`${name} `));

test('without a media address the policy allows only the site itself', async () => {
  const original = process.env.PUBLIC_MEDIA_BASE_URL;
  try {
    process.env.PUBLIC_MEDIA_BASE_URL = '';
    const { default: config } = await import('../../astro.config.mjs?no-media');
    assert.equal(directive(config, 'img-src'), "img-src 'self' data:");
    assert.equal(directive(config, 'media-src'), "media-src 'self'");
  } finally {
    if (original === undefined) delete process.env.PUBLIC_MEDIA_BASE_URL;
    else process.env.PUBLIC_MEDIA_BASE_URL = original;
  }
});

test('the media CloudFront origin is allowed for images and video', async () => {
  const original = process.env.PUBLIC_MEDIA_BASE_URL;
  try {
    process.env.PUBLIC_MEDIA_BASE_URL = 'https://d123.cloudfront.net/';
    const { default: config } = await import('../../astro.config.mjs?media');
    for (const name of ['img-src', 'media-src']) {
      const sources = directive(config, name).split(/\s+/);
      assert.ok(sources.includes('https://d123.cloudfront.net'));
    }
  } finally {
    if (original === undefined) delete process.env.PUBLIC_MEDIA_BASE_URL;
    else process.env.PUBLIC_MEDIA_BASE_URL = original;
  }
});
