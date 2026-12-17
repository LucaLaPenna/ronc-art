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

## API Gateway prerequisites for production

Use the existing private bootstrap state before enabling or retrying the contact
API. When production apply is enabled, bootstrap manages the shared
`AWSServiceRoleForAPIGateway` for `ops.apigateway.amazonaws.com`. If the role
already exists outside this state, confirm ownership and import its ARN into
`aws_iam_service_linked_role.api_gateway[0]` before planning. Never delete the
shared role to resolve a conflict. Disabling apply requires a separate ownership
review because Terraform protects this role from destruction.

Review the bootstrap plan for the role and the production apply policy. The
deployment role cannot create service linked roles. Its additional tagging
permission covers stage collections in the configured region only when the
request carries `Project=ronc-art`. CreateStage is `apigateway:POST` on
`/apis/<id>/stages`; that collection has no tags, so the grant uses the request
tag. The same statement also allows `apigateway:TagResource`, which API Gateway
may check for inline tags even though IAM Access Analyzer reports it as
[unrecognised](https://repost.aws/questions/QUMw9zvPe8RQ6SiE7YDEKmRQ/).
After the approved bootstrap apply, generate a fresh release plan and check that
it accounts for resources already created by any partial apply.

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

## Exact one-time production bootstrap sequence

Use an approved private encrypted directory outside the checkout as `$PRIVATE`
and a short-lived `ronc-art-operator` SSO profile. Commands below are POSIX shell
examples for an authorised later session; do not run them in public Actions.
Set `AWS_ACCOUNT_ID` to the approved account and verify the caller identity before
any plan. Set `umask 077`. No command in this runbook has been executed on AWS.

1. Merge the release pipeline PR and wait for the CI/CD push run on main to pass.
   Configure the single `production` environment, main and tag rules, reviewers,
   release-tag protections and switches exactly as in
   [GitHub configuration](github-environments.md). Keep every switch false.
2. Dispatch **Inspect production OIDC subject** on branch `main` and approve its
   production environment job. It prints only `aud` and `sub`, never the token,
   and assumes no AWS role. Record the subject exactly; recent repositories can
   have `repo:LucaLaPenna@OWNER_ID/ronc-art@REPO_ID:environment:production`.
   Older repositories may have `repo:LucaLaPenna/ronc-art:environment:production`.
   Do not guess IDs or configure both formats. Custom subject templates need a
   separately reviewed migration. [GitHub's subject formats](https://docs.github.com/en/actions/reference/security/oidc#immutable-subject-claims).
3. Prepare private `bootstrap.tfvars.json` with the approved `aws_account_id`,
   `aws_region` (`eu-west-2`), exact `github_production_oidc_subject` and existing
   same-account `github_oidc_provider_arn`. If no provider exists, separately
   approve its creation: URL `https://token.actions.githubusercontent.com`, client
   ID `sts.amazonaws.com`. Do not create a duplicate or a permanent access key.
   Provider creation is deliberately outside Terraform's website root.
4. In the private workspace, initialise bootstrap and save/scan/render the plan:

```sh
export AWS_PROFILE=ronc-art-operator
aws sso login --profile "$AWS_PROFILE"
aws sts get-caller-identity
terraform -chdir=infrastructure/bootstrap init -input=false -lockfile=readonly
terraform -chdir=infrastructure/bootstrap plan -input=false \
  -var-file="$PRIVATE/bootstrap.tfvars.json" -out="$PRIVATE/bootstrap.tfplan"
terraform -chdir=infrastructure/bootstrap show -json "$PRIVATE/bootstrap.tfplan" > "$PRIVATE/bootstrap.tfplan.json"
bash scripts/scanTerraformPlan.sh "$PRIVATE/bootstrap.tfplan.json" "$PRIVATE/bootstrap-reports"
terraform -chdir=infrastructure/bootstrap show -no-color "$PRIVATE/bootstrap.tfplan" > "$PRIVATE/bootstrap.review.txt"
sha256sum "$PRIVATE/bootstrap.tfplan" > "$PRIVATE/bootstrap.sha256"
```

Bootstrap's initial state is local: run this checkout on approved encrypted storage
and preserve `infrastructure/bootstrap/terraform.tfstate*` privately. Review state
bucket protections and the optional planning role policy. Obtain explicit approval
for the exact bootstrap plan digest. Then, in a separately authorised step:

```sh
sha256sum --check "$PRIVATE/bootstrap.sha256"
terraform -chdir=infrastructure/bootstrap apply -input=false "$PRIVATE/bootstrap.tfplan"
terraform -chdir=infrastructure/bootstrap output -json > "$PRIVATE/bootstrap-outputs.json"
```

5. Create `$PRIVATE/backend.production.hcl` (substitute the approved account):

```hcl
bucket              = "ronc-art-state"
key                 = "production/terraform.tfstate"
region              = "eu-west-2"
allowed_account_ids = ["APPROVED_ACCOUNT_ID"]
```

6. Create `$PRIVATE/production.tfvars.json` with only the approved values. Initially
   use `environment: "production"`, `aws_region: "eu-west-2"`, `aws_account_id`,
   `github_oidc_provider_arn`, `github_production_oidc_subject`,
   `production_enabled: false`, `contact: null`. Certificate can initially be
   omitted. Follow the exact save/scan/review/digest/apply separation in
   [infrastructure planning](infrastructure-planning.md). Obtain separate approval
   for this website plan. Never substitute the preview backend or provision preview.
7. Save website outputs privately with `terraform -chdir=infrastructure output
-json > "$PRIVATE/website-outputs.json"`. Populate **all** production secrets
   from [the configuration table](github-environments.md), including the exact
   subject, state bucket and bootstrap planning-role output. Set
   `TF_PRODUCTION_CONFIG_JSON={}` initially. Bootstrap also creates the `ronc-art-workload-boundary`
   permissions boundary, which the website deploy and contact roles must carry;
   apply bootstrap before the website root. Set bootstrap variable
   `github_production_infrastructure_oidc_subject` to the verified production
   subject with its environment name replaced by `production-infrastructure`, apply bootstrap privately and
   store `production_apply_role_arn` as `AWS_TERRAFORM_APPLY_ROLE_ARN` in the
   **production-infrastructure** environment only.
8. Verify state/KMS/lock access, the role trusts, account allowlists, protections,
   recovery owner and budgets. Enable only `INFRASTRUCTURE_PLANNING_ENABLED` and
   dispatch the readiness plan on main. It cannot apply or enable CloudFront.
   Reproduce any failure privately; review exact denied reads before changing IAM.
9. Complete content, legal, photographs, privacy, accessibility and production
   approvals through review. Prepare the certificate/apex DNS arrangement and
   separately approve the private plan enabling the distribution and any DNS
   changes. Contact/SES has additional gates. After authorised infrastructure and
   DNS work, update `TF_PRODUCTION_CONFIG_JSON` so it matches exactly what was
   applied (certificate ARN and any contact artifact), then dispatch the readiness
   plan and confirm it shows **no changes**. Release plans use this configuration:
   a stale value would propose removing the certificate, alias or contact backend.
   Repeat this after every private infrastructure change. Then enable `PRODUCTION_DEPLOYMENT_ENABLED`, publish `v1.0.0` manually,
   approve production, and record live acceptance. Leave preview disabled.

Thereafter routine releases need only a newly published stable SemVer release.
The release pipeline plans infrastructure and asks for approval only when the
plan contains changes. The first live publish and immutable
artifact rollback cannot be rehearsed without launch/provisioning authorisation.
