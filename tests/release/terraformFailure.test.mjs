import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { failures } from '../../scripts/reportTerraformFailure.mjs';

function error(address, detail) {
  return JSON.stringify({
    type: 'diagnostic',
    diagnostic: { severity: 'error', address, detail },
  });
}

test('only source names and fixed categories survive private diagnostics', () => {
  const stage = error(
    'aws_apigatewayv2_stage.contact[0]',
    'AccessDenied: apigateway:TagResource arn:secret\n::warning::leak',
  );
  assert.deepEqual(
    failures(
      [
        'private text',
        'null',
        stage,
        stage,
        error(
          'aws_lambda_function.contact["secret"]',
          'AccessDenied iam:CreateServiceLinkedRole',
        ),
        error('aws_secret.private', 'secret value'),
        JSON.stringify({
          type: 'diagnostic',
          diagnostic: { severity: 'warning', detail: 'AccessDenied' },
        }),
      ].join('\n'),
    ),
    [
      'aws_apigatewayv2_stage.contact | API Gateway tagging denied',
      'aws_lambda_function.contact | Service linked role creation denied',
      'Resource unavailable | Terraform error',
    ],
  );
});

test('stale plans, lock failures and unreadable errors remain distinct', () => {
  assert.deepEqual(failures(error(undefined, 'Saved plan is stale')), [
    'Resource unavailable | Saved plan no longer matches state',
  ]);
  assert.deepEqual(
    failures(error(undefined, 'Error acquiring the state lock')),
    ['Resource unavailable | State lock unavailable'],
  );
  assert.deepEqual(failures('raw secret'), [
    'Resource unavailable | No structured error available',
  ]);
});

test('plan and apply both use private JSON diagnostics', () => {
  const script = readFileSync('scripts/releaseInfrastructure.sh', 'utf8');
  for (const mode of ['plan', 'apply']) {
    assert.ok(
      script.includes('terraform -chdir=infrastructure ' + mode + ' -json'),
    );
    assert.ok(script.includes('> "$private/' + mode + '.log" 2>&1'));
  }
  assert.equal(script.match(/^\s+report_failure$/gm)?.length, 2);
});
