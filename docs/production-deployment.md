# Production delivery and rollback

Delivery remains inactive. The distribution defaults to disabled, its S3 origin
is private, and the publishing OIDC role can write only its website bucket and
invalidate its own distribution. No DNS resource is managed here.

## Before the first release

Complete the [public repository review](public-repository-audit.md),
[environment configuration](github-environments.md),
[bootstrap](aws-bootstrap.md) and [private plan review](infrastructure-planning.md).
Confirm protection enforcement, operational owner, budget alerts, state recovery,
certificate, infrastructure plan and separately authorised apply evidence.

Keep `PRODUCTION_DEPLOYMENT_ENABLED` off until launch is explicitly approved.
Complete `release-approval.json` honestly through a reviewed change: content,
privacy, cookie inventory, infrastructure, accessibility and production approval,
legal address, real photographs and verified contact/social details are required.
Do not set approvals just to obtain a successful build. Enquiry approval is a
separate gate; see [SES readiness](ses-production-readiness.md).

## Release procedure for a later authorised session

1. Select the full reviewed main SHA. Verify all five main push workflows passed
   for that SHA; resolve findings and review comments. Record the change and
   approval reference privately. Review non-critical security findings too.
2. Run `npm ci` and `npm run build:production` with the pinned tools in a clean
   workspace. The command checks approvals and removes/rejects preview material.
   CI's ordinary preview build is not the production release artifact.
3. Review the private launch plan enabling the intended distribution,
   certificate/aliases and contact settings. The automated readiness plan
   deliberately cannot enable CloudFront. Any apply and DNS work remain separate
   approvals with their own rollback plans.
4. Dispatch **Deploy approved production** from main with `release_sha`. Its
   build job checks ancestry and the five successful push workflows, builds the
   selected commit without AWS credentials and uploads static files only.
5. A reviewer checks the SHA, target account, configuration and artifact before
   approving the `production` environment. The publish job rejects missing or
   mismatched target secrets before obtaining temporary OIDC credentials.
6. Assets upload first with immutable caching. Pages then sync with short cache
   lifetime; CloudFront invalidation must complete. Do not mark a failed or
   timed-out publish successful based solely on files appearing in S3.
7. Run the launch acceptance checks in `docs/launch.md`. Record SHA, run URL,
   timestamp, operator, config/infrastructure versions and acceptance evidence
   privately. These PRs do not assert live acceptance has passed.

## Rollback rehearsal and response

Before launch, identify and rehearse redeployment of a known good approved main
SHA in an authorised test environment. Dispatch the same gated workflow with
that SHA; checks, builds, release approvals and environment review still apply.
Old preview/unapproved commits cannot be used as rollback releases.

Rollback rebuilds the selected source: it is not a byte-for-byte restoration of
an archived artifact. Dependency availability, tool changes and current external
configuration can prevent it. If rebuild fails, stop and use a separately approved
S3 version recovery plan; the publishing role intentionally has no object-version
read/restore permissions. Do not grant broad access during an incident.

Hashed assets are retained when pages change so open sessions keep working.
The second sync excludes `_astro/*` from deletion. Review storage growth and a
safe cleanup policy separately. S3 retains non-current versions for 30 days;
this is a limited recovery window, not indefinite backup.

A static rollback does not revert Terraform, SES, DNS, mailbox configuration or
GitHub secrets. Coordinate those recovery steps separately. After any rollback,
verify HTTPS, routes, CSP, cache invalidation and synthetic enquiries if enabled.
Turn the repository delivery switch off to stop new dispatches; it does not
disable an already serving site or abort an in-flight publish.
