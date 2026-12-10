# Protected GitHub configuration

Use one GitHub environment named **production**. No `production-plan`, staging,
or AWS preview environment is needed. Leave `PREVIEW_DEPLOYMENT_ENABLED=false`;
optional preview source remains available but creates no resources by itself.
This change does not modify GitHub settings.

## Environment protections

Under Settings → Environments → production:

- Deployment branches and tags: **Selected branches and tags**.
- Add a **Branch** rule named `main` and a separate **Tag** rule named `v*`.
- Do not choose “Protected branches only” or only a branch rule for `main`.
  Release events run on `refs/tags/v…`, even when the commit is on main.
- Require a trusted reviewer, disable administrator bypass, and prevent self
  review where an independent reviewer is available. If the sole maintainer
  cannot satisfy independent review, arrange another reviewer before enabling
  delivery; do not leave an impossible approval rule unnoticed.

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

| Secret                                    | Source                                                     |
| ----------------------------------------- | ---------------------------------------------------------- |
| `AWS_ACCOUNT_ID`                          | Approved 12-digit target account                           |
| `AWS_DEPLOY_ROLE_ARN`                     | Website `production_deploy_role_arn` output                |
| `WEBSITE_BUCKET`                          | Website `website_bucket` output                            |
| `CLOUDFRONT_DISTRIBUTION_ID`              | Website `production_distribution_id` output                |
| `TF_STATE_BUCKET`                         | Bootstrap `state_bucket` output                            |
| `AWS_TERRAFORM_PLAN_ROLE_ARN`             | Bootstrap `production_plan_role_arn` output                |
| `GITHUB_OIDC_PROVIDER_ARN`                | Approved existing provider ARN                             |
| `GITHUB_PRODUCTION_OIDC_SUBJECT`          | Verified exact production subject; see bootstrap           |
| `TF_PRODUCTION_CONFIG_JSON`               | Initially `{}`; approved certificate/contact settings only |
| `SES_SENDER_EMAIL`, `SES_RECIPIENT_EMAIL` | Only for separately approved contact planning              |

Set these under Environment secrets, not repository variables or workflow inputs.
No static AWS keys. Separate plan and deploy roles share the exact production
subject and audience `sts.amazonaws.com`. A single environment does not isolate
roles by workflow: approved production jobs could request either role. Plan has
resource reads and state-lock writes only; deploy has website writes and scoped
invalidation only. Infrastructure apply credentials are never available in Actions.
Review every workflow change accordingly. Stronger workflow-specific trust would
require a reviewed OIDC subject customisation and migration of every consumer.

Repository variables (not environment variables, because job guards run first):
`INFRASTRUCTURE_PLANNING_ENABLED=false`, `PRODUCTION_DEPLOYMENT_ENABLED=false`,
`PREVIEW_DEPLOYMENT_ENABLED=false`. Enable planning after bootstrap/protection
verification; enable production delivery only after explicit launch approval.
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
