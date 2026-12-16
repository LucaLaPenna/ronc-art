#!/usr/bin/env bash
# Release pipeline Terraform steps. The repository is public, so Terraform
# output, plans, state and configuration never reach logs or artifacts in
# clear text. Logs stay in RUNNER_TEMP and are deleted with the plan material.
set -euo pipefail
umask 077

mode=${1:-}
private="$RUNNER_TEMP/production-plan"
encrypted="$RUNNER_TEMP/encrypted-plan"
mkdir -p "$private" "$encrypted"

: "${AWS_ACCOUNT_ID:?}" "${TF_STATE_BUCKET:?}" "${TF_PLAN_PASSPHRASE:?}"
if (( ${#TF_PLAN_PASSPHRASE} < 32 )); then
  echo '::error::TF_PLAN_PASSPHRASE must be at least 32 characters.'
  exit 1
fi

crypt() {
  openssl enc -aes-256-cbc -pbkdf2 -iter 600000 -md sha256 -salt \
    -pass env:TF_PLAN_PASSPHRASE "$@"
}

init() {
  if ! terraform -chdir=infrastructure init -input=false -lockfile=readonly \
    -backend-config="bucket=$TF_STATE_BUCKET" \
    -backend-config='key=production/terraform.tfstate' \
    -backend-config='region=eu-west-2' \
    -backend-config="allowed_account_ids=[\"$AWS_ACCOUNT_ID\"]" > "$private/init.log" 2>&1; then
    echo '::error::Backend initialisation failed. Reproduce privately with operator credentials.'
    exit 1
  fi
}

report_failure() {
  # Never forward raw diagnostics, even if the reporter itself fails.
  node scripts/reportTerraformFailure.mjs "$mode" "$private/$mode.log" 2>/dev/null ||
    echo "::error::Terraform $mode failed. Inspect the private state before retrying."
}

case "$mode" in
  plan)
    init
    status=0
    terraform -chdir=infrastructure plan -json -input=false -lock-timeout=120s -detailed-exitcode \
      -var-file="$private/production.tfvars.json" -out="$private/production.tfplan" \
      > "$private/plan.log" 2>&1 || status=$?
    if [[ $status == 0 ]]; then
      echo 'changes=false' >> "$GITHUB_OUTPUT"
      echo 'Infrastructure: no changes. Apply gate skipped.' >> "$GITHUB_STEP_SUMMARY"
      exit 0
    fi
    if [[ $status != 2 ]]; then
      report_failure
      exit 1
    fi
    terraform -chdir=infrastructure show -json "$private/production.tfplan" \
      > "$private/production.tfplan.json" 2> "$private/show.log"
    if ! bash scripts/scanTerraformPlan.sh "$private/production.tfplan.json" "$private/reports" \
      > "$private/scan.log" 2>&1; then
      echo '::error::Plan scan found blocking issues. Review privately before releasing again.'
      exit 1
    fi
    # Public summary: addresses and actions only, never attribute values.
    {
      echo '### Infrastructure changes awaiting approval'
      echo
      echo '| Action | Resource |'
      echo '| --- | --- |'
      jq -r '.resource_changes[]
        | select(.change.actions != ["no-op"] and .change.actions != ["read"])
        | "| \(.change.actions | join(" then ")) | `\(.address)` |"' \
        "$private/production.tfplan.json"
      echo
      echo 'Approve **production-infrastructure** to apply exactly this plan.'
    } >> "$GITHUB_STEP_SUMMARY"
    crypt -in "$private/production.tfplan" -out "$encrypted/production.tfplan.enc"
    (cd "$encrypted" && sha256sum production.tfplan.enc > production.tfplan.enc.sha256)
    echo 'changes=true' >> "$GITHUB_OUTPUT"
    ;;
  apply)
    (cd "$encrypted" && sha256sum --check --quiet production.tfplan.enc.sha256)
    crypt -d -in "$encrypted/production.tfplan.enc" -out "$private/production.tfplan"
    init
    # A saved plan is applied exactly; Terraform rejects it if state moved on.
    if ! terraform -chdir=infrastructure apply -json -input=false -lock-timeout=120s \
      "$private/production.tfplan" > "$private/apply.log" 2>&1; then
      report_failure
      exit 1
    fi
    echo 'Infrastructure: approved plan applied.' >> "$GITHUB_STEP_SUMMARY"
    ;;
  *)
    echo 'Usage: releaseInfrastructure.sh plan|apply' >&2
    exit 2
    ;;
esac
