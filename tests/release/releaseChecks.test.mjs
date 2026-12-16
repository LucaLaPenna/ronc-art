import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import {
  missingApprovals,
  removePreviewAssets,
  requiredApprovals,
  verifyPublicBuild,
  verifyReleaseApproval,
} from '../../scripts/releaseChecks.mjs';

test('unknown or false approval values block a release', () => {
  assert.deepEqual(missingApprovals({}), requiredApprovals);
  assert.ok(
    missingApprovals({ contentApproved: 'true' }).includes('contentApproved'),
  );
});

test('unapproved content cannot be released', async () => {
  await assert.rejects(
    verifyReleaseApproval({}, { contact: {}, social: {} }, []),
    /Release blocked/,
  );
});

test('a project needs at least one photograph or video', async () => {
  const approval = {
    ...Object.fromEntries(requiredApprovals.map((key) => [key, true])),
    legalName: 'Owner',
    serviceAddress: 'Address',
    approvalReference: 'Review',
    logoPath: '/images/ronc-logo.webp',
  };
  const business = {
    contact: { email: 'a@example.com', phone: '1' },
    social: { instagram: 'i', tiktok: 't' },
  };
  const videoOnly = { photos: [], videos: [{ src: 'v.mp4' }] };
  await verifyReleaseApproval(approval, business, [videoOnly]);
  await assert.rejects(
    verifyReleaseApproval(approval, business, [{ photos: [], videos: [] }]),
    /photographs or videos/,
  );
});

test('preview markers in generated HTML block a public build', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'ronc-release-'));
  try {
    await writeFile(join(dir, 'index.html'), '<h1>Development preview</h1>');
    await assert.rejects(verifyPublicBuild(dir), /Preview content/);
    await writeFile(join(dir, 'index.html'), '<h1>Approved content</h1>');
    await verifyPublicBuild(dir);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});

test('illustrative assets are removed and preview references block publication', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'ronc-concept-'));
  try {
    await writeFile(join(dir, 'concept-hero.ABC123.webp'), 'preview');
    await assert.rejects(verifyPublicBuild(dir), /Preview asset/);
    await removePreviewAssets(dir);
    await verifyPublicBuild(dir);
    await writeFile(
      join(dir, 'index.html'),
      '<img src="/_astro/concept-hero.ABC123.webp">',
    );
    await assert.rejects(verifyPublicBuild(dir), /Preview content/);
    await writeFile(join(dir, 'index.html'), '<p>Illustrative comparison</p>');
    await assert.rejects(verifyPublicBuild(dir), /Preview content/);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});
