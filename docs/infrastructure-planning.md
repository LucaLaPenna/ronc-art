# Production infrastructure planning and apply

`production-plan.yml` is manual, main-only, and disabled unless repository
variable `INFRASTRUCTURE_PLANNING_ENABLED=true`. It verifies a successful
`ci-cd.yaml` push run on main and enters the single `production` environment. It validates
account/role/configuration, assumes the **planning** role through OIDC, locks
state and scans a saved Terraform plan. It never applies or uploads plans, state,
configuration or scan reports. Temporary material is deleted even on failure.

Plans set `production_enabled` from the repository variable
`PRODUCTION_DEPLOYMENT_ENABLED`, so once delivery is switched on no plan proposes
disabling the live distribution. Before launch it stays `false`.

## Release pipeline apply

Every published release plans infrastructure in `production.yml` and, only when
the plan has changes, pauses for approval in the `production-infrastructure`
environment before applying that exact encrypted plan with the bootstrap
`ronc-art-production-apply` role. The repository is public, so Terraform output
is written only to deleted runner files, plans are AES-256 encrypted before upload
(3-day retention), and the summary shows resource addresses and actions only.
Review the change in the pull request diff; reproduce detailed attribute values
privately with the commands below when needed. The manual private apply below
remains the route for bootstrap, recovery and first launch. Both planning and delivery
share `production-deployment` concurrency; external operators must coordinate.

## Bootstrap and role boundary

Follow [bootstrap](aws-bootstrap.md) and [protected secrets](github-environments.md).
The bootstrap root now includes an optional `ronc-art-production-plan` role.
It has resource reads for this stack, prefix-scoped state read and lock writes,
and same-account S3/KMS access for the state bucket. It cannot write production
resources, publish the website, change DNS, update IAM or write the state file.
Some CloudFront discovery, log-group discovery and API Gateway metadata reads
cannot be restricted by a project name; review these account metadata permissions.
The policy grants no log contents, SES sending or customer enquiry access.
If provider refresh needs another read, stop and review the exact denied action
and resource; do not attach Administrator/ReadOnlyAccess as a shortcut.

Plan and deploy roles use the same exact production environment OIDC subject
and `sts.amazonaws.com` audience. Single-environment approval is the common
trust boundary, not workflow-specific role isolation. Apply credentials are
never installed in GitHub. The OIDC inspection workflow obtains no AWS session.

## Review and apply an exact saved plan

Public Actions is a readiness check, not a private reviewable apply artifact.
In an authorised encrypted private operator workspace, with temporary SSO access
and Terraform **1.16.4**, select a reviewed full main SHA and record the config,
provider lock hashes and backend/state version. Use shell variables below only
in that private session; paths are absolute and do not belong in this repository.

```sh
# Complete aws-bootstrap.md first; PRIVATE is an approved encrypted directory.
export AWS_PROFILE=ronc-art-operator
aws sso login --profile "$AWS_PROFILE"
aws sts get-caller-identity
# Check identity privately against the approved account before continuing.
terraform -chdir=infrastructure init -input=false -lockfile=readonly \
  -backend-config="$PRIVATE/backend.production.hcl"
terraform -chdir=infrastructure plan -input=false -lock-timeout=60s \
  -var-file="$PRIVATE/production.tfvars.json" -out="$PRIVATE/production.tfplan"
terraform -chdir=infrastructure show -json "$PRIVATE/production.tfplan" > "$PRIVATE/production.tfplan.json"
bash scripts/scanTerraformPlan.sh "$PRIVATE/production.tfplan.json" "$PRIVATE/reports"
terraform -chdir=infrastructure show -no-color "$PRIVATE/production.tfplan" > "$PRIVATE/production.review.txt"
sha256sum "$PRIVATE/production.tfplan" "$PRIVATE/production.tfvars.json" \
  infrastructure/.terraform.lock.hcl > "$PRIVATE/review.sha256"
```

Review **all** findings and the rendered plan privately. Obtain explicit approval
identifying the saved plan digest, account, SHA, config/state versions and intended
changes. No apply is authorised by preparing this PR or passing CI. Only after
approval, in the same reviewed checkout/configuration and short-lived session:

```sh
sha256sum --check "$PRIVATE/review.sha256"
terraform -chdir=infrastructure apply -input=false "$PRIVATE/production.tfplan"
```

Never run a new plan inside the apply step, use `-auto-approve`, apply an unsigned
workflow input as code, or broaden the deployment role into an infrastructure
role. Terraform rejects stale saved plans; if state/config/source changes or the
plan expires operationally, regenerate, scan, review and approve a new plan.
Keep encrypted evidence under the owner's approved retention policy. Separately
approve any distribution enablement, certificate/DNS work and contact launch.
