import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

for (const name of ['production', 'preview']) {
  test(`${name} delivery stays on trusted main with protected secrets`, async () => {
    const workflow = await readFile(`.github/workflows/${name}.yml`, 'utf8');
    assert.match(workflow, /workflow_dispatch:/);
    assert.doesNotMatch(workflow, /pull_request_target:|workflow_run:/);
    const guards = workflow.match(/^ {4}if:.*$/gm);
    assert.equal(guards.length, name === 'production' ? 4 : 2);
    for (const guard of guards) {
      assert.ok(guard.includes("github.repository == 'LucaLaPenna/ronc-art'"));
      if (name === 'production') {
        assert.ok(guard.includes("startsWith(github.ref, 'refs/tags/v')"));
      } else {
        assert.ok(guard.includes("github.ref == 'refs/heads/main'"));
      }
    }
    assert.match(workflow, new RegExp(`environment: ${name}`));
    assert.doesNotMatch(
      workflow,
      /vars\.(?:AWS_ACCOUNT_ID|PRODUCTION_BUCKET|PRODUCTION_DISTRIBUTION_ID|PRODUCTION_DEPLOY_ROLE_ARN|PREVIEW_BUCKET|PREVIEW_DEPLOY_ROLE_ARN)\b/,
    );
    assert.match(
      workflow,
      /allowed-account-ids: \$\{\{ secrets.AWS_ACCOUNT_ID \}\}/,
    );
    assert.match(workflow, /mask-aws-account-id: true/);
    assert.match(workflow, /DEPLOY_ROLE.*secrets\./);
    assert.ok(workflow.includes(`role/ronc-art-${name}-deploy`));
    assert.doesNotMatch(workflow, /AWS_ACCESS_KEY_ID|AWS_SECRET_ACCESS_KEY/);
  });
}

test('advancing main during approval cannot change the validator or release', async () => {
  const workflow = await readFile('.github/workflows/production.yml', 'utf8');
  const [prepare, plan, apply, deploy] = workflow.split(
    /^ {2}(?:infrastructure-plan|infrastructure-apply|deploy):$/m,
  );
  assert.match(
    prepare,
    /id: trusted\s+uses: actions\/checkout@[^\n]+\s+with:\s+ref: main/,
  );
  assert.ok(
    prepare.includes('validation_sha: ${{ steps.trusted.outputs.commit }}'),
  );
  assert.ok(prepare.includes('sha: ${{ steps.validate.outputs.sha }}'));
  assert.ok(plan.includes('ref: ${{ needs.prepare.outputs.sha }}'));
  for (const job of [apply, deploy]) {
    assert.doesNotMatch(job, /ref: main/);
    assert.ok(job.includes('ref: ${{ needs.prepare.outputs.validation_sha }}'));
    assert.match(job, /fetch-depth: 0/);
    assert.match(job, /node scripts\/releaseDelivery\.mjs/);
    assert.ok(job.includes('RELEASE_SHA: ${{ needs.prepare.outputs.sha }}'));
    assert.ok(job.includes('RECHECK_SHA: ${{ steps.recheck.outputs.sha }}'));
    assert.ok(job.includes('[[ "$RECHECK_SHA" == "$RELEASE_SHA" ]]'));
  }
});

test('production release builds have no AWS and rollback never rebuilds', async () => {
  const workflow = await readFile('.github/workflows/production.yml', 'utf8');
  assert.match(workflow, /release:\s+types: \[published\]/);
  assert.doesNotMatch(workflow, /release_sha|pull_request:|^ {2}push:/m);
  const [prepare, infrastructure] = workflow.split('\n  infrastructure-plan:');
  const deploy = workflow.split('\n  deploy:')[1];
  assert.doesNotMatch(prepare, /id-token:|secrets\.|environment:/);
  assert.match(prepare, /if: github.event_name == 'release'/);
  assert.match(prepare, /retention-days: 90/);
  assert.match(deploy, /artifact-ids:/);
  assert.doesNotMatch(deploy, /npm ci|npm run build/);
  assert.ok(
    deploy.indexOf('aws s3 cp production-build') <
      deploy.indexOf('aws s3 sync production-build "'),
  );
  assert.match(deploy, /aws s3 cp production-build .*--recursive/);
  const [plan, apply] = infrastructure.split('\n  infrastructure-apply:');
  assert.match(plan, /environment: production\n/);
  assert.match(plan, /if: .*github.event_name == 'release'/);
  assert.doesNotMatch(plan, /APPLY|terraform .*apply/);
  assert.match(apply, /environment: production-infrastructure\n/);
  assert.match(apply, /outputs.changes == 'true'/);
  assert.match(apply, /role\/ronc-art-production-apply/);
  assert.ok(
    apply.indexOf('node scripts/releaseDelivery.mjs') <
      apply.indexOf('role-to-assume:'),
  );
  assert.match(apply, /\[\[ "\$RECHECK_SHA" == "\$RELEASE_SHA" \]\]/);
  assert.doesNotMatch(deploy, /APPLY_ROLE|production-infrastructure/);
  assert.match(deploy, /!cancelled\(\) && !failure\(\)/);
  const readiness = await readFile(
    '.github/workflows/production-plan.yml',
    'utf8',
  );
  assert.match(readiness, /environment: production\n/);
  assert.doesNotMatch(
    readiness,
    /environment: production-plan|terraform .*apply/,
  );
});

test('PR checks do not receive deployment environments or OIDC permission', async () => {
  const workflow = await readFile('.github/workflows/ci-cd.yaml', 'utf8');
  assert.match(workflow, /pull_request:/);
  assert.match(workflow, /push:\s+branches: \[main\]/);
  assert.doesNotMatch(
    workflow,
    /id-token:|environment:|secrets\.|pull_request_target:/,
  );
  assert.match(workflow, /SKIP_BROWSER: .*github.event_name == 'pull_request'/);
  for (const name of ['preview', 'production-plan']) {
    const gate = await readFile(`.github/workflows/${name}.yml`, 'utf8');
    assert.ok(gate.includes('.github/workflows/ci-cd.yaml'));
    assert.ok(gate.includes('.conclusion == "success"'));
  }
});

test('release Terraform never prints or uploads plans in clear text', async () => {
  const script = await readFile('scripts/releaseInfrastructure.sh', 'utf8');
  for (const command of script.match(/terraform -chdir(?:\\\n|[^\n])*/g)) {
    assert.match(command, /> "\$private\/[a-z.]+"/, command);
  }
  assert.match(script, /-pass env:TF_PLAN_PASSPHRASE/);
  assert.match(script, /select\(.change.actions/);
  assert.doesNotMatch(
    script,
    /set -x|-auto-approve|\.change\.(?:after|before)/,
  );
});
