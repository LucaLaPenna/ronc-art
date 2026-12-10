# AWS bootstrap and private state

This runbook prepares a later authorised session. No apply has been performed.
Use the pinned Terraform version in CI and the committed provider lockfiles.

## Prerequisites and order

1. Confirm a dedicated Ronc Art account versus an existing account; record the
   decision privately. Confirm `eu-west-2`, budget alerts, operational owner and
   recovery access. Use a short-lived operator/SSO session, never an IAM access
   key in GitHub. Confirm `aws sts get-caller-identity` privately.
2. Review `infrastructure/bootstrap` offline with fmt/init/validate. Set
   `TF_VAR_aws_account_id` privately. Its provider rejects other accounts.
3. In a private encrypted operator workspace, run bootstrap init with
   `-input=false -lockfile=readonly`, then `plan -out=bootstrap.tfplan`.
   Render and scan the saved plan privately using `scripts/scanTerraformPlan.sh`.
   Obtain explicit approval for that exact plan before any apply. Never run
   bootstrap from a public Actions job: its initial state is local.
4. After a separately authorised apply, verify bucket public access blocking,
   ownership enforcement, versioning, default SSE-KMS and TLS-only policy.
   Preserve bootstrap state and backups in approved encrypted private storage.
   Test recovery ownership. `prevent_destroy` is not a backup or IAM control.
5. Review the existing GitHub OIDC provider in that account, or approve its
   creation separately. Audience: `sts.amazonaws.com`. Do not duplicate an
   existing provider. Pass its ARN as `github_oidc_provider_arn` to the website
   root. Review the exact production/preview subject strings in the IAM files.
6. Configure the website root's backend in an ignored local file copied from
   the relevant example. Set the real bucket and `allowed_account_ids`, keeping
   preview and production keys separate. Never initialise production with the
   preview key or use a workspace to compensate for the wrong backend.
7. Run `terraform -chdir=infrastructure init -input=false -lockfile=readonly
   -backend-config=backend.production.hcl` from the repository root. The file
   path is relative to `infrastructure`. Supply approved private variables;
   keep `production_enabled=false` and `contact=null` for the first plan.
   Scan/review the saved website plan and obtain a separate apply approval.
8. Only after approved provisioning, populate protected environment secrets
   from reviewed outputs. Validate GitHub protections before enabling delivery.

## State access and recovery

The state bucket inherits AWS-managed KMS encryption. Verify the chosen operator
and plan role can use its key in the same account; use a reviewed customer key if
key-policy control is needed. Backend account restrictions are independent of
the provider restriction, so configure both. Native S3 locking is enabled.

Scope backend access to the approved key: `s3:ListBucket` for its prefix,
`s3:GetObject`/`s3:PutObject` for state and
`s3:GetObject`/`s3:PutObject`/`s3:DeleteObject` for its `.tflock` object. State
deletion is not needed for normal plans. Review KMS permissions separately.
Planning requires lock writes as well as AWS resource reads; it is not a purely
read-only AWS session.

State, backup state, plan binaries, `terraform show -json`, `.terraform` backend
metadata, scanner reports and tfvars can all expose protected configuration.
GitHub secret masking and Terraform `sensitive` labels do not make these safe to
publish. No CI upload or PR plan comment is allowed.

If a lock remains, confirm no active operator/run before an approved unlock.
If state recovery is needed, stop concurrent work, preserve the current version,
review a prior S3 version privately, restore only with approval and refresh/plan
before applying. Never delete/recreate the state bucket to resolve a lock.

See [Terraform S3 backend permissions and locking](https://developer.hashicorp.com/terraform/language/backend/s3).
