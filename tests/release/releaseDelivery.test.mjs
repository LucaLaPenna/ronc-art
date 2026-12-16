import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import {
  validateRelease,
  validateChecks,
  validateRollback,
  resolveTrustedRelease,
} from '../../scripts/releaseDelivery.mjs';

const sha = 'a'.repeat(40);
const release = { tag_name: 'v1.2.3', draft: false, prerelease: false };
const files = [
  'validate',
  'security',
  'pipeline-security',
  'infrastructure',
  'browser',
];

test('annotated release tags resolve to main commits and off-main commits fail', () => {
  const directory = mkdtempSync(join(tmpdir(), 'ronc-release-'));
  const git = (...args) =>
    execFileSync(
      'git',
      [
        '-c',
        'user.name=Release Test',
        '-c',
        'user.email=release@example.invalid',
        ...args,
      ],
      { cwd: directory, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] },
    ).trim();
  try {
    git('init');
    git('commit', '--allow-empty', '-m', 'main');
    const main = git('rev-parse', 'HEAD');
    git('update-ref', 'refs/remotes/origin/main', main);
    git('tag', '-a', 'v1.0.0', '-m', 'approved');
    assert.equal(resolveTrustedRelease('v1.0.0', directory), main);
    git('commit', '--allow-empty', '-m', 'off-main');
    git('tag', 'v2.0.0');
    assert.throws(() => resolveTrustedRelease('v2.0.0', directory));
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
});
const legacyRuns = files.map((file, i) => ({
  id: i + 1,
  run_number: 1,
  run_attempt: 1,
  path: `.github/workflows/${file}.yml`,
  head_sha: sha,
  head_branch: 'main',
  event: 'push',
  status: 'completed',
  conclusion: 'success',
}));

const runs = [{ ...legacyRuns[0], path: '.github/workflows/ci-cd.yaml' }];

test('only published stable SemVer releases are accepted', () => {
  assert.doesNotThrow(() => validateRelease(release, 'v1.2.3'));
  for (const tag of [
    'v01.2.3',
    '1.2.3',
    'v1.2.3-beta',
    'v1.2.3+build',
    'v1.2',
    'v1.2.3/x',
  ]) {
    assert.throws(() => validateRelease({ ...release, tag_name: tag }, tag));
  }
  for (const change of [
    { draft: true },
    { prerelease: true },
    { tag_name: 'v9.0.0' },
  ]) {
    assert.throws(() => validateRelease({ ...release, ...change }, 'v1.2.3'));
  }
});

test('a deleted and recreated release cannot replace the approved release', () => {
  assert.throws(() => validateRelease({ ...release, id: 20 }, 'v1.2.3', 10));
});

test('the latest exact-commit main push pipeline must succeed', () => {
  assert.doesNotThrow(() => validateChecks(runs, sha));
  for (const change of [
    { conclusion: 'failure' },
    { conclusion: 'cancelled' },
    { path: '.github/workflows/other.yaml' },
    { event: 'workflow_dispatch' },
    { status: 'in_progress' },
    { head_branch: 'feature' },
    { event: 'pull_request' },
    { head_sha: 'b'.repeat(40) },
  ]) {
    assert.throws(() =>
      validateChecks([{ ...runs[0], ...change }, ...runs.slice(1)], sha),
    );
  }
  assert.throws(() => validateChecks(runs.slice(1), sha));
  assert.throws(() =>
    validateChecks(
      [...runs, { ...runs[0], id: 99, run_number: 2, conclusion: 'failure' }],
      sha,
    ),
  );
});

test('only legacy rollbacks may rely on the five original checks', () => {
  assert.throws(() => validateChecks(legacyRuns, sha));
  assert.doesNotThrow(() => validateChecks(legacyRuns, sha, true));
  assert.throws(() => validateChecks(legacyRuns.slice(1), sha, true));
  assert.throws(() =>
    validateChecks([...legacyRuns, { ...runs[0], conclusion: 'failure' }], sha),
  );
  assert.throws(() =>
    validateChecks(
      [...runs, { ...runs[0], run_attempt: 2, conclusion: 'failure' }],
      sha,
    ),
  );
});

const run = {
  id: 100,
  path: '.github/workflows/production.yml',
  head_sha: sha,
  event: 'release',
  status: 'completed',
  conclusion: 'success',
  repository: { full_name: 'LucaLaPenna/ronc-art' },
};
const artifact = {
  id: 200,
  name: 'production-release',
  expired: false,
  workflow_run: { id: 100, head_sha: sha },
};

test('rollback requires an unexpired immutable artifact from a successful original release run', () => {
  assert.doesNotThrow(() => validateRollback(run, artifact, sha));
  for (const change of [
    { event: 'workflow_dispatch' },
    { conclusion: 'failure' },
    { path: '.github/workflows/validate.yml' },
    { head_sha: 'b'.repeat(40) },
    { repository: { full_name: 'attacker/ronc-art' } },
  ]) {
    assert.throws(() => validateRollback({ ...run, ...change }, artifact, sha));
  }
  for (const change of [
    { expired: true },
    { name: 'website-build' },
    { workflow_run: { id: 101, head_sha: sha } },
    { id: 0 },
  ]) {
    assert.throws(() => validateRollback(run, { ...artifact, ...change }, sha));
  }
});
