import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import {
  missingApprovals,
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
