import { execFileSync } from 'node:child_process';
import { appendFileSync, readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const repository = 'LucaLaPenna/ronc-art';
const pipeline = '.github/workflows/ci-cd.yaml';
const legacyWorkflows = [
  'validate',
  'security',
  'pipeline-security',
  'infrastructure',
  'browser',
].map((name) => `.github/workflows/${name}.yml`);

export function validateRelease(release, tag, expectedId = release.id) {
  if (
    !/^v(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/.test(tag ?? '') ||
    release.tag_name !== tag ||
    release.draft !== false ||
    release.prerelease !== false ||
    release.id !== expectedId
  ) {
    throw new Error(
      'A published stable vMAJOR.MINOR.PATCH release is required.',
    );
  }
}

export function validateChecks(runs, sha, legacyRollback = false) {
  const workflows = legacyRollback ? legacyWorkflows : [pipeline];
  for (const file of workflows) {
    const latest = runs
      .filter(
        (run) =>
          run.path?.split('@')[0] === file &&
          run.head_sha === sha &&
          run.head_branch === 'main' &&
          run.event === 'push',
      )
      .sort(
        (a, b) => b.run_number - a.run_number || b.run_attempt - a.run_attempt,
      )[0];
    if (latest?.status !== 'completed' || latest.conclusion !== 'success') {
      throw new Error(`Successful main push CI required: ${file}`);
    }
  }
}

export function validateRollback(run, artifact, sha) {
  if (
    run.repository?.full_name !== repository ||
    run.event !== 'release' ||
    run.path?.split('@')[0] !== '.github/workflows/production.yml' ||
    run.head_sha !== sha ||
    run.status !== 'completed' ||
    run.conclusion !== 'success' ||
    !Number.isSafeInteger(artifact.id) ||
    artifact.id <= 0 ||
    artifact.name !== 'production-release' ||
    artifact.expired !== false ||
    artifact.workflow_run?.id !== run.id ||
    artifact.workflow_run?.head_sha !== sha
  ) {
    throw new Error('Rollback artifact provenance or retention check failed.');
  }
}

export function resolveTrustedRelease(tag, cwd = process.cwd()) {
  const git = (...args) =>
    execFileSync('git', args, {
      cwd,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'pipe'],
    }).trim();
  const sha = git('rev-parse', '--verify', `refs/tags/${tag}^{commit}`);
  git('merge-base', '--is-ancestor', sha, 'refs/remotes/origin/main');
  return sha;
}

function api(path, paginate = false) {
  const args = ['api', `repos/${repository}/${path}`];
  if (paginate) args.push('--paginate', '--slurp');
  return JSON.parse(
    execFileSync('gh', args, { encoding: 'utf8', maxBuffer: 20 * 1024 * 1024 }),
  );
}

function verify() {
  if (process.env.GITHUB_REPOSITORY !== repository)
    throw new Error('Unexpected repository.');
  const event = process.env.GITHUB_EVENT_NAME;
  const payload = JSON.parse(
    readFileSync(process.env.GITHUB_EVENT_PATH, 'utf8'),
  );
  const rollback = event === 'workflow_dispatch';
  const tag = rollback ? process.env.RELEASE_TAG : payload.release?.tag_name;
  if (rollback && process.env.GITHUB_REF !== 'refs/heads/main')
    throw new Error('Rollback runs from main only.');
  if (
    !rollback &&
    (event !== 'release' ||
      payload.action !== 'published' ||
      process.env.GITHUB_REF !== `refs/tags/${tag}`)
  )
    throw new Error('Unexpected release event.');
  validateRelease(
    api(`releases/tags/${encodeURIComponent(tag)}`),
    tag,
    rollback ? undefined : payload.release.id,
  );
  // Resolve annotated tags to commits; target_commitish is not evidence of ancestry.
  const sha = resolveTrustedRelease(tag);
  if (!rollback && sha !== process.env.GITHUB_SHA)
    throw new Error('Release tag moved.');
  const pages = api(
    `actions/runs?head_sha=${sha}&event=push&per_page=100`,
    true,
  );
  // Older release artifacts predate the unified workflow. Inspect the tagged tree,
  // never the outcome of a failed CI run, to select their original checks.
  const legacyRollback =
    rollback &&
    !execFileSync('git', ['ls-tree', '--name-only', sha, '--', pipeline], {
      encoding: 'utf8',
    }).trim();
  validateChecks(
    pages.flatMap((page) => page.workflow_runs),
    sha,
    legacyRollback,
  );
  let artifactId = '';
  if (rollback) {
    const runId = process.env.RELEASE_RUN_ID;
    if (!/^[1-9]\d*$/.test(runId ?? ''))
      throw new Error('Original release run ID required.');
    const run = api(`actions/runs/${runId}`);
    const artifacts = api(`actions/runs/${runId}/artifacts?per_page=100`, true)
      .flatMap((page) => page.artifacts)
      .filter((item) => item.name === 'production-release');
    if (artifacts.length !== 1)
      throw new Error('Exactly one original artifact required.');
    validateRollback(run, artifacts[0], sha);
    artifactId = artifacts[0].id;
  }
  appendFileSync(
    process.env.GITHUB_OUTPUT,
    `sha=${sha}\ntag=${tag}\nartifact_id=${artifactId}\n`,
  );
}

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  try {
    verify();
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
