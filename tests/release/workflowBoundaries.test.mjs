import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

for (const name of ['production', 'preview']) {
  test(`${name} delivery stays on trusted main with protected secrets`, async () => {
    const workflow = await readFile(`.github/workflows/${name}.yml`, 'utf8');
    assert.match(workflow, /workflow_dispatch:/);
    assert.doesNotMatch(workflow, /pull_request_target:|workflow_run:/);
    const guards = workflow.match(/^ {4}if:.*$/gm);
    assert.equal(guards.length, 2);
    for (const guard of guards) {
      assert.ok(guard.includes("github.repository == 'LucaLaPenna/ronc-art'"));
      assert.ok(guard.includes("github.ref == 'refs/heads/main'"));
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

test('PR checks do not receive deployment environments or OIDC permission', async () => {
  for (const name of [
    'validate',
    'security',
    'pipeline-security',
    'infrastructure',
    'browser',
  ]) {
    const workflow = await readFile(`.github/workflows/${name}.yml`, 'utf8');
    assert.match(workflow, /pull_request:/);
    assert.doesNotMatch(workflow, /id-token:|environment:|secrets\./);
  }
});
