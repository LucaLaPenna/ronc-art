# Launch and rollback checklist

Review implementation PRs in dependency order. Confirm exact-head
checks and resolved comments. Do not merge or apply anything without approval.

## Content and compliance

- [ ] Original logo, verified contact details, social links, approved real photographs.
- [ ] Final privacy notice, cookie inventory, trading details, rights and retention.
- [ ] ICO fee assessment, accessibility review, service descriptions and photo permissions.
- [ ] Approved configuration and removal of every preview placeholder.
- [ ] Record the review reference in release-approval.json. Never set approvals merely to pass a check.

## Infrastructure and delivery

- [ ] Confirm AWS account, region, costs, budgets, state bootstrap and OIDC roles.
- [ ] Review Terraform plans and all findings; critical findings and secrets block.
- [ ] Verify restricted preview access, HTTPS, direct S3 denial, routing, CSP and browser interactions.
- [ ] Verify production GitHub environment protection, exact main SHA verification and rollback.
- [ ] Verify certificate in us-east-1 and CloudFront aliases; no DNS changes during review.
- [ ] For contact: verify sender, recipient, test mail, abuse controls, privacy and retention before enabling enquiries.

## DNS and release

Use the [domain and launch evidence record](production-launch-evidence.md) and
[production delivery runbook](production-deployment.md). Every live check needs
new evidence; CI success alone does not satisfy launch approval.

Export current zone records and lower TTL only with approval. Preserve MX,
SPF, DKIM, DMARC, verification and other unrelated records. Confirm the
registrar supports apex alias or equivalent flattening; otherwise agree a
supported hosting/DNS arrangement before changing records. Verify certificate
validation and correct domain names. Record old targets and TTLs for rollback.

Run the guarded production build. Publish only after explicit environment
approval, then verify HTTPS, routes, cache behaviour, mobile accessibility,
performance and privacy using synthetic data. Do not enable live enquiries
until separately approved. Record release SHA, time, artifact and operator.
Rollback by redeploying a previously approved main SHA or restoring prior
DNS records if necessary; verify the result. No live deployment has occurred.

## Budget

The automated homepage budget is at most 25 local responses and 750 KB
uncompressed response bytes. Review actual mobile network transfer, LCP,
INP and CLS with approved photography before launch. The automated local
budget is not a substitute for real performance measurements.

## Content security policy

Astro generates per-page CSP hashes for bundled scripts and styles. The
CloudFront header adds non-conflicting frame, object, base and form controls;
preview additionally prohibits form submissions. Both CSP policies apply.
Browser checks must pass before preview publication, and the actual edge
headers and interactive behaviour must be verified after approved deployment.
