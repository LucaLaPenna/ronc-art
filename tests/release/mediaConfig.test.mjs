import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';

test('the configured media host is a separate allowed image and video source', async () => {
  const original = process.env.PUBLIC_MEDIA_BASE_URL;
  try {
    process.env.PUBLIC_MEDIA_BASE_URL = 'https://media.example.com';
    const { default: config } =
      await import('../../astro.config.mjs?external-media');
    for (const name of ['img-src', 'media-src']) {
      const directive = config.security.csp.directives.find((value) =>
        value.startsWith(`${name} `),
      );
      assert.ok(directive.split(/\s+/).includes('https://media.example.com'));
    }
  } finally {
    if (original === undefined) delete process.env.PUBLIC_MEDIA_BASE_URL;
    else process.env.PUBLIC_MEDIA_BASE_URL = original;
  }
});

test('local environment files configure the same media host for browser security', async () => {
  const original = process.env.PUBLIC_MEDIA_BASE_URL;
  const originalMode = process.env.NODE_ENV;
  const cwd = process.cwd();
  const root = tmpdir();
  const directory = await mkdtemp(join(root, 'ronc-media-env-'));
  try {
    delete process.env.PUBLIC_MEDIA_BASE_URL;
    process.env.NODE_ENV = 'development';
    await writeFile(
      join(directory, '.env.local'),
      'PUBLIC_MEDIA_BASE_URL=https://cdn.example.com\n',
    );
    process.chdir(directory);
    const { default: config } =
      await import('../../astro.config.mjs?local-media');
    const directive = config.security.csp.directives.find((value) =>
      value.startsWith('img-src '),
    );
    assert.ok(directive.split(/\s+/).includes('https://cdn.example.com'));
  } finally {
    process.chdir(cwd);
    if (original === undefined) delete process.env.PUBLIC_MEDIA_BASE_URL;
    else process.env.PUBLIC_MEDIA_BASE_URL = original;
    if (originalMode === undefined) delete process.env.NODE_ENV;
    else process.env.NODE_ENV = originalMode;
    assert.equal(dirname(directory), root);
    await rm(directory, { recursive: true, force: true });
  }
});

test('without a media address the policy allows only the site itself', async () => {
  const original = process.env.PUBLIC_MEDIA_BASE_URL;
  try {
    process.env.PUBLIC_MEDIA_BASE_URL = '';
    const { default: config } = await import('../../astro.config.mjs?no-media');
    const directives = config.security.csp.directives;
    assert.ok(directives.includes("img-src 'self' data:"));
    assert.ok(directives.includes("media-src 'self'"));
  } finally {
    if (original === undefined) delete process.env.PUBLIC_MEDIA_BASE_URL;
    else process.env.PUBLIC_MEDIA_BASE_URL = original;
  }
});

test('a non-HTTPS media address is rejected', async () => {
  const original = process.env.PUBLIC_MEDIA_BASE_URL;
  try {
    process.env.PUBLIC_MEDIA_BASE_URL = 'http://media.example.com';
    await assert.rejects(import('../../astro.config.mjs?insecure-media'));
  } finally {
    if (original === undefined) delete process.env.PUBLIC_MEDIA_BASE_URL;
    else process.env.PUBLIC_MEDIA_BASE_URL = original;
  }
});
