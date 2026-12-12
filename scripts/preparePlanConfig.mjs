import { writeFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';

export function createPlanConfig({
  account,
  oidc,
  subject,
  configuration,
  sender,
  recipient,
  enabled = false,
}) {
  if (!/^[0-9]{12}$/.test(account ?? '')) throw new Error('Invalid account');
  if (
    !/^repo:LucaLaPenna(@[0-9]+)?\/ronc-art(@[0-9]+)?:environment:production$/.test(
      subject ?? '',
    )
  ) {
    throw new Error('Invalid production OIDC subject');
  }
  if (
    oidc !==
    `arn:aws:iam::${account}:oidc-provider/token.actions.githubusercontent.com`
  ) {
    throw new Error('Invalid OIDC provider');
  }
  const settings = JSON.parse(configuration);
  if (
    !settings ||
    Array.isArray(settings) ||
    typeof settings !== 'object' ||
    Object.keys(settings).some(
      (key) => !['production_certificate_arn', 'contact'].includes(key),
    )
  ) {
    throw new Error('Unsupported configuration');
  }
  const certificate = settings.production_certificate_arn;
  if (
    certificate != null &&
    !new RegExp(
      `^arn:aws:acm:us-east-1:${account}:certificate/[0-9a-f-]{36}$`,
    ).test(certificate)
  ) {
    throw new Error('Invalid certificate');
  }
  let contact = null;
  if (settings.contact != null) {
    const artifact = settings.contact;
    const fields = ['artifact_bucket', 'artifact_key', 'artifact_version'];
    if (
      typeof artifact !== 'object' ||
      Array.isArray(artifact) ||
      Object.keys(artifact).some((key) => !fields.includes(key)) ||
      fields.some(
        (key) => typeof artifact[key] !== 'string' || !artifact[key].trim(),
      ) ||
      artifact.artifact_bucket !== `ronc-art-artifacts-${account}` ||
      artifact.artifact_version === 'null' ||
      !artifact.artifact_key.startsWith('contact/') ||
      ![sender, recipient].every(
        (email) =>
          typeof email === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email),
      )
    ) {
      throw new Error('Invalid contact configuration');
    }
    contact = {
      ...artifact,
      sender_email: sender,
      recipient_email: recipient,
      website_origin: 'https://ronc-art.co.uk',
    };
  }
  return {
    ...settings,
    aws_account_id: account,
    aws_region: 'eu-west-2',
    environment: 'production',
    github_oidc_provider_arn: oidc,
    github_production_oidc_subject: subject,
    // Follows the delivery switch so plans never propose disabling a live site.
    production_enabled: enabled === true,
    contact,
  };
}

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  try {
    const config = createPlanConfig({
      account: process.env.AWS_ACCOUNT_ID,
      oidc: process.env.GITHUB_OIDC_PROVIDER_ARN,
      subject: process.env.GITHUB_PRODUCTION_OIDC_SUBJECT,
      configuration: process.env.TF_PRODUCTION_CONFIG_JSON,
      sender: process.env.SES_SENDER_EMAIL,
      recipient: process.env.SES_RECIPIENT_EMAIL,
      enabled: process.env.PRODUCTION_ENABLED === 'true',
    });
    await writeFile(process.argv[2], JSON.stringify(config), { mode: 0o600 });
  } catch {
    console.error(
      'Invalid protected Terraform configuration. Review it privately.',
    );
    process.exitCode = 1;
  }
}
