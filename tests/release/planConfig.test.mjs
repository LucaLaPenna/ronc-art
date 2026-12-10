import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createPlanConfig } from '../../scripts/preparePlanConfig.mjs';

const input = {
  account: '123456789012',
  oidc: 'arn:aws:iam::123456789012:oidc-provider/token.actions.githubusercontent.com',
  configuration: '{}',
};

test('production planning pins the account, region and closed launch gate', () => {
  assert.deepEqual(createPlanConfig(input), {
    aws_account_id: input.account,
    aws_region: 'eu-west-2',
    environment: 'production',
    github_oidc_provider_arn: input.oidc,
    production_enabled: false,
    contact: null,
  });
});

test('missing, cross-account or arbitrary Terraform settings are rejected', () => {
  for (const change of [
    { account: '' },
    { oidc: input.oidc.replace('123456789012', '210987654321') },
    { configuration: '{' },
    { configuration: 'null' },
    { configuration: '[]' },
    { configuration: '{"production_enabled":true}' },
    { configuration: '{"environment":"preview"}' },
    { configuration: '{"production_certificate_arn":"bad"}' },
    {
      configuration:
        '{"production_certificate_arn":"arn:aws:acm:eu-west-2:123456789012:certificate/example"}',
    },
  ]) {
    assert.throws(() => createPlanConfig({ ...input, ...change }));
  }
});
