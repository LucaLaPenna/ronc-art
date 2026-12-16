import { readFile } from 'node:fs/promises';
import { spawnSync } from 'node:child_process';
import {
  removePreviewAssets,
  verifyPublicBuild,
  verifyReleaseApproval,
} from './releaseChecks.mjs';
import { business } from '../src/data/business.ts';
import { projects } from '../src/data/projects.ts';

try {
  // Project photographs and videos are served only from the media bucket.
  if (!process.env.PUBLIC_MEDIA_BASE_URL?.startsWith('https://')) {
    throw new Error('Release blocked: PUBLIC_MEDIA_BASE_URL is not set.');
  }
  const approval = JSON.parse(await readFile('release-approval.json', 'utf8'));
  await verifyReleaseApproval(approval, business, projects);
  const result = spawnSync('npm', ['run', 'build'], {
    stdio: 'inherit',
    env: {
      ...process.env,
      PUBLIC_RELEASE_MODE: 'production',
      PUBLIC_ENQUIRIES_ENABLED:
        approval.enquiriesApproved === true ? 'true' : 'false',
    },
  });
  if (result.status !== 0) throw new Error('Production build failed.');
  await removePreviewAssets('dist');
  await verifyPublicBuild('dist');
} catch (error) {
  console.error(error instanceof Error ? error.message : 'Release blocked.');
  process.exitCode = 1;
}
