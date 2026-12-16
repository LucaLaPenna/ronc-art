# Protected GitHub configuration

Use two GitHub environments: **production** (automatic release delivery and
planning) and **production-infrastructure** (the single manual gate: Terraform
apply). No `production-plan`, staging, or AWS preview environment is needed. Leave `PREVIEW_DEPLOYMENT_ENABLED=false`;
optional preview source remains available but creates no resources by itself.
This change does not modify GitHub settings.

## Environment protections

Under Settings → Environments → production:

- Deployment branches and tags: **Selected branches and tags**.
- Add a **Branch** rule named `main` and a separate **Tag** rule named `v*`.
- Do not choose “Protected branches only” or only a branch rule for `main`.
  Release events run on `refs/tags/v…`, even when the commit is on main.
- **No required reviewers.** Publishing a release deploys automatically; the
  tag ruleset below and the workflow's SemVer, ancestry and CI checks are the
  controls for this environment.

Under Settings → Environments → production-infrastructure:

- Deployment branches and tags: **Selected branches and tags**, with only a
  **Tag** rule `v*` (no branch rule). Only the release apply job uses it.
- **Required reviewers**: the owner. Allow self-review while there is a single
  maintainer (leave “Prevent self-review” off) and disable administrator bypass.
- The job pauses here only when a release's plan contains changes; releases
  without infrastructure changes skip it. Approve within three days (encrypted
  plan artifact retention), otherwise publish a new release.

The tag glob is deliberately broader than SemVer. The workflow additionally
checks stable SemVer, resolved tag ancestry and successful main push CI.
Protect `main` with PRs and all required checks. Create an active **tag ruleset**
`Protect release tags`, target `v*`, restricting updates and deletions. Restrict
creation to trusted release maintainers with an appropriate creation bypass;
verify that the maintainer can create a new tag while ordinary writers cannot
move/delete existing release tags. Never create a branch named like a release.
A tag runs workflow code from that tagged commit: tag permissions are a security
boundary, even though the current workflow validates ancestry.

## Protected environment secrets

| Secret                                    | Source                                                       |
| ----------------------------------------- | ------------------------------------------------------------ |
| `AWS_ACCOUNT_ID`                          | Approved 12-digit target account                             |
| `AWS_DEPLOY_ROLE_ARN`                     | Website `production_deploy_role_arn` output                  |
| `WEBSITE_BUCKET`                          | Website `website_bucket` output                              |
| `CLOUDFRONT_DISTRIBUTION_ID`              | Website `production_distribution_id` output                  |
| `TF_STATE_BUCKET`                         | Bootstrap `state_bucket` output                              |
| `AWS_TERRAFORM_PLAN_ROLE_ARN`             | Bootstrap `production_plan_role_arn` output                  |
| `OIDC_PROVIDER_ARN`                       | Approved existing provider ARN                               |
| `PRODUCTION_OIDC_SUBJECT`                 | Verified exact production subject; see bootstrap             |
| `TF_PRODUCTION_CONFIG_JSON`               | Initially `{}`; approved certificate/contact settings only   |
| `SES_SENDER_EMAIL`, `SES_RECIPIENT_EMAIL` | Only for separately approved contact planning                |
| `TF_PLAN_PASSPHRASE`                      | Random 64+ characters; also set in production-infrastructure |

Secrets for **production-infrastructure** only: `AWS_ACCOUNT_ID`, `TF_STATE_BUCKET`,
`TF_PLAN_PASSPHRASE` (same value as production) and `AWS_TERRAFORM_APPLY_ROLE_ARN`
(bootstrap `production_apply_role_arn` output). Generate the passphrase locally,
for example `openssl rand -base64 48`, and never store it anywhere else in the repository.

Set these under Environment secrets, not repository variables or workflow inputs.
No static AWS keys. Plan and deploy roles share the exact production subject and
audience `sts.amazonaws.com`: plan has resource reads and state-lock writes only;
deploy has website writes and scoped invalidation only. The apply role trusts only
the `production-infrastructure` subject, so it is reachable only after reviewer
approval and never from delivery, planning or pull request jobs. It may only manage
roles that carry the bootstrap-owned `ronc-art-workload-boundary`, so an approved
plan still cannot give the deploy or contact roles more than website publishing,
invalidation and enquiry sending.
Review every workflow change accordingly. Stronger workflow-specific trust would
require a reviewed OIDC subject customisation and migration of every consumer.

Repository variables (not environment variables, because job guards run first):
`INFRASTRUCTURE_PLANNING_ENABLED=false`, `PRODUCTION_DEPLOYMENT_ENABLED=false`,
`PREVIEW_DEPLOYMENT_ENABLED=false`. Enable planning after bootstrap/protection
verification; enable production delivery only after explicit launch approval.
Also set repository variable `PUBLIC_MEDIA_BASE_URL` to the media distribution's
HTTPS address (`infrastructure/media` output). Production builds refuse to run
without it, because project photographs and videos are served only from there.
Keep Actions artifact retention at **90 days**. Record release run ID, artifact
ID/digest and expiry privately after each successful release; deleting a run or
artifact removes rollback availability. Public artifacts contain public website
files only, never Terraform plans, state, credentials or private configuration.

After migration verification, remove obsolete `production-plan` environment and
repository deployment configuration variables. Do not enable delivery as a
migration test. Record protection settings and reviewer availability privately.

Sources: [environment branch/tag rules](https://docs.github.com/en/actions/reference/workflows-and-actions/deployments-and-environments),
[release event refs](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#release),
[AWS OIDC](https://docs.github.com/en/actions/how-tos/secure-your-work/security-harden-deployments/oidc-in-aws).
