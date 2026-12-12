import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createPlanConfig } from '../../scripts/preparePlanConfig.mjs';

const input = {
  account: '123456789012',
  subject: 'repo:LucaLaPenna/ronc-art:environment:production',
  oidc: 'arn:aws:iam::123456789012:oidc-provider/token.actions.githubusercontent.com',
  configuration: '{}',
};

test('production planning pins the account, region and closed launch gate', () => {
  assert.deepEqual(createPlanConfig(input), {
    aws_account_id: input.account,
    aws_region: 'eu-west-2',
    environment: 'production',
    github_oidc_provider_arn: input.oidc,
    github_production_oidc_subject: input.subject,
    production_enabled: false,
    contact: null,
  });
});

test('the distribution is enabled only by the explicit delivery switch', () => {
  assert.equal(
    createPlanConfig({ ...input, enabled: true }).production_enabled,
    true,
  );
  assert.equal(
    createPlanConfig({ ...input, enabled: 'true' }).production_enabled,
    false,
  );
});

test('missing, cross-account or arbitrary Terraform settings are rejected', () => {
  for (const change of [
    { account: '' },
    { subject: '' },
    { subject: 'repo:LucaLaPenna/ronc-art:environment:production-plan' },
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

const contact = {
  artifact_bucket: 'ronc-art-artifacts-123456789012',
  artifact_key: 'contact/reviewed.zip',
  artifact_version: 'reviewed-version',
};

test('contact planning requires explicit artifact configuration and protected SES addresses', () => {
  const config = createPlanConfig({
    ...input,
    configuration: JSON.stringify({ contact }),
    sender: 'sender@example.com',
    recipient: 'recipient@example.com',
  });
  assert.deepEqual(config.contact, {
    ...contact,
    sender_email: 'sender@example.com',
    recipient_email: 'recipient@example.com',
    website_origin: 'https://ronc-art.co.uk',
  });
});

test('contact rejects absent secrets, injected addresses and unversioned or foreign artifacts', () => {
  const enabled = {
    ...input,
    configuration: JSON.stringify({ contact }),
    sender: 'sender@example.com',
    recipient: 'recipient@example.com',
  };
  for (const change of [
    { sender: '' },
    {
      configuration: JSON.stringify({
        contact: { ...contact, artifact_version: 'null' },
      }),
    },
    { recipient: 'recipient@example.com\r\nBcc: other@example.com' },
    {
      configuration: JSON.stringify({
        contact: { ...contact, artifact_version: '' },
      }),
    },
    {
      configuration: JSON.stringify({
        contact: { ...contact, artifact_bucket: 'another-account' },
      }),
    },
    {
      configuration: JSON.stringify({
        contact: { ...contact, recipient_email: 'override@example.com' },
      }),
    },
  ]) {
    assert.throws(() => createPlanConfig({ ...enabled, ...change }));
  }
  assert.equal(
    createPlanConfig({ ...input, sender: enabled.sender }).contact,
    null,
  );
});
