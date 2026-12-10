# Production infrastructure planning

`production-plan.yml` is manual, restricted to this repository's main branch and
off unless repository variable `INFRASTRUCTURE_PLANNING_ENABLED` is `true`.
It checks the five successful main workflows, enters `production-plan`, validates
the account and role, prepares configuration, obtains OIDC credentials and scans
a saved Terraform plan. It never applies, uploads plans, comments plan output or
prints configuration. It always deletes private temporary files.

The plan always holds `production_enabled=false`. This workflow prepares the
disabled infrastructure; enabling CloudFront requires a separately reviewed
private launch plan. Static delivery and planning share a concurrency group.
Operators must also coordinate external Terraform sessions using state locks.

## Owner setup required before enabling

Protect `production-plan` with main-only branches and independent approval,
preventing self-review/bypass where available. Add environment secrets:

| Secret                        | Value                                         |
| ----------------------------- | --------------------------------------------- |
| `AWS_ACCOUNT_ID`              | Approved account                              |
| `TF_STATE_BUCKET`             | Bootstrap `state_bucket` output               |
| `AWS_TERRAFORM_PLAN_ROLE_ARN` | Approved `ronc-art-production-plan` role      |
| `GITHUB_OIDC_PROVIDER_ARN`    | Existing provider ARN in the same account     |
| `TF_PRODUCTION_CONFIG_JSON`   | `{}` or approved `production_certificate_arn` |

The planning role is an **unprovisioned prerequisite**, not the static deployment
role. An owner must approve its trust for exact subject
`repo:LucaLaPenna/ronc-art:environment:production-plan` and STS audience, resource
read permissions, state-prefix/lock access and KMS use. Do not attach Administrator
or grant infrastructure writes to make a plan succeed. Bootstrap remains an
operator task. No role, secrets or environment has been created by this PR.

## Plan review and apply boundary

Public Actions logs/artifacts are unsuitable for account configuration and plan
contents. The job reports only completion/failure; it is a readiness check, not
a reviewable apply artifact. Reports include lower-severity findings and are
intentionally discarded with the runner. Before apply, reproduce the plan and
scanner reports in an approved encrypted private workspace, review **all**
findings, obtain approval for that exact saved plan and apply only that file in
a separately authorised session. Never reconstruct and auto-approve a fresh plan.
If ongoing private review storage is wanted, choose and approve it separately.

Changes to certificate/contact configuration and backend state can change a plan
even when its Git SHA is unchanged. Record SHA, private configuration version,
provider lock hashes, state version, findings and approval reference privately.
Keep launch gates closed until live acceptance evidence exists.
