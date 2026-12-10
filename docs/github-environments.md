# Protected GitHub configuration

Create environments and configure protections before adding secrets. Names are
case-sensitive. Restrict `production` and `preview` to main, require an independent
reviewer and prevent self-review/bypass where supported. Leave deployment switches
unset until these controls are verified. This PR does not change GitHub settings.

| Environment | Secret                       | Source                              |
| ----------- | ---------------------------- | ----------------------------------- |
| production  | `AWS_ACCOUNT_ID`             | Approved target account             |
| production  | `AWS_DEPLOY_ROLE_ARN`        | `production_deploy_role_arn` output |
| production  | `WEBSITE_BUCKET`             | `website_bucket` output             |
| production  | `CLOUDFRONT_DISTRIBUTION_ID` | `production_distribution_id` output |
| preview     | `AWS_ACCOUNT_ID`             | Approved target account             |
| preview     | `PREVIEW_DEPLOY_ROLE_ARN`    | `preview_deploy_role_arn` output    |
| preview     | `PREVIEW_BUCKET`             | `website_bucket` output for preview |

Set these through repository Settings → Environments → the named environment →
Environment secrets. Do not paste values into PRs, issues or workflow inputs.
Do not add `AWS_ACCESS_KEY_ID` or `AWS_SECRET_ACCESS_KEY`. OIDC supplies temporary
credentials; the secrets hold configuration, not permanent AWS authentication.

Repository **variables** `PRODUCTION_DEPLOYMENT_ENABLED` and
`PREVIEW_DEPLOYMENT_ENABLED` remain explicit, non-sensitive kill switches because
the jobs evaluate them before entering an environment. Default is off. The
workflow only runs from this repository's main branch. Environment restrictions
and exact IAM `aud`/`sub` conditions remain mandatory even with those guards.

Migration: create protected environment secrets from reviewed outputs, verify
names and account matches privately, then remove obsolete repository variables
`AWS_ACCOUNT_ID`, `PRODUCTION_BUCKET`, `PRODUCTION_DISTRIBUTION_ID`,
`PRODUCTION_DEPLOY_ROLE_ARN`, `PREVIEW_BUCKET` and `PREVIEW_DEPLOY_ROLE_ARN`.
Existing delivery fails closed until the new secrets exist. Do not toggle delivery
on to test the migration during PR review.

Secrets are not copied to forks. Authorised code in this repository can still
disclose them; masking cannot protect derived values or entire Terraform plans.
Account IDs, hostnames and email headers can also become observable after launch.
Keep state and deployment results private independently of GitHub masking.

See [GitHub's AWS OIDC guidance](https://docs.github.com/en/actions/how-tos/secure-your-work/security-harden-deployments/oidc-in-aws).
