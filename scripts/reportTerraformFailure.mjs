import { appendFileSync, readFileSync, readdirSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

function declaredResources() {
  const names = new Set();
  for (const file of readdirSync('infrastructure').filter((name) =>
    name.endsWith('.tf'),
  )) {
    const source = readFileSync('infrastructure/' + file, 'utf8');
    for (const [, type, name] of source.matchAll(
      /^resource "(aws_\w+)" "(\w+)"/gm,
    )) {
      names.add(type + '.' + name);
    }
  }
  return names;
}

function category(diagnostic) {
  const text = [diagnostic.summary, diagnostic.detail].join(' ');
  if (/saved plan is stale|saved plan does not match/i.test(text))
    return 'Saved plan no longer matches state';
  if (/acquiring the state lock/i.test(text)) return 'State lock unavailable';
  if (
    /AccessDenied|not authorized|Forbidden|UnauthorizedOperation/i.test(text)
  ) {
    if (/apigateway:TagResource\b/i.test(text))
      return 'API Gateway tagging denied';
    if (/iam:CreateServiceLinkedRole\b/i.test(text))
      return 'Service linked role creation denied';
    return 'Access denied';
  }
  if (/throttl|too many requests/i.test(text)) return 'Request throttled';
  return 'Terraform error';
}

// Only source declarations and fixed labels may reach the public workflow.
export function failures(log) {
  const resources = declaredResources();
  const messages = new Set();
  for (const line of log.split('\n')) {
    let event;
    try {
      event = JSON.parse(line);
    } catch {
      continue;
    }
    if (event?.type !== 'diagnostic' || event.diagnostic?.severity !== 'error')
      continue;
    const diagnostic = event.diagnostic;
    const address =
      typeof diagnostic.address === 'string'
        ? diagnostic.address.split('[')[0]
        : '';
    const resource = resources.has(address) ? address : 'Resource unavailable';
    messages.add(resource + ' | ' + category(diagnostic));
  }
  if (!messages.size)
    messages.add('Resource unavailable | No structured error available');
  return [...messages];
}

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  const mode = process.argv[2];
  if (!['plan', 'apply'].includes(mode)) process.exit(1);
  const rows = failures(readFileSync(process.argv[3], 'utf8'));
  const advice =
    mode === 'apply'
      ? 'Changes may be partially applied. Review state and generate a fresh plan.'
      : 'Review the configuration and CloudTrail before retrying.';
  for (const row of rows)
    console.log('::error::Terraform ' + mode + ' failed. ' + row);
  appendFileSync(
    process.env.GITHUB_STEP_SUMMARY,
    [
      '### Terraform ' + mode + ' failed',
      '',
      'Resource | Error',
      '--- | ---',
      ...rows,
      '',
      advice,
      '',
    ].join('\n'),
  );
}
