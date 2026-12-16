#!/usr/bin/env bash
set -euo pipefail
umask 077

if [[ $# != 2 ]]; then
  echo 'Usage: bash scripts/scanTerraformPlan.sh APPROVED_PLAN_JSON PRIVATE_REPORT_DIRECTORY' >&2
  exit 2
fi

plan=$(realpath "$1")
test -f "$plan"
mkdir -p "$2"
reports=$(realpath "$2")
cache=$(mktemp -d)
trap 'rm -rf "$cache"' EXIT

image='ghcr.io/aquasecurity/trivy:0.77.0@sha256:6c905f47039ccead7e05e9c452b9a880e02d5a410d7eb6b70fa71fd9f7f54a36'
docker pull "$image"
scan() {
  docker run --rm --user "$(id -u):$(id -g)" \
    -v "$plan:/plan/plan.json:ro" \
    -v "$cache:/cache" \
    "$image" config --cache-dir /cache "$@" /plan/plan.json
}

scan --severity UNKNOWN,LOW,MEDIUM,HIGH,CRITICAL --exit-code 0 > "$reports/all-findings.txt"
echo "All findings retained in $reports/all-findings.txt"
# AWS-0067 needs a Lambda permission's source_arn. On a first apply that ARN
# belongs to an API Gateway created in the same plan, so it is "known after
# apply" and Trivy reads it as missing. Skip the rule in Trivy and enforce it
# here instead: every Lambda permission must set source_arn, either as a value
# or as a reference to a resource the plan creates.
missing=$(jq -r '
  .resource_changes[]?
  | select(.type == "aws_lambda_permission")
  | select(.change.actions | index("delete") | not)
  | select(((.change.after.source_arn // "") == "")
      and ((.change.after_unknown.source_arn // false) != true))
  | .address' "$plan")
if [[ -n "$missing" ]]; then
  echo "Lambda permissions without a source ARN:" >> "$reports/critical-findings.txt"
  echo "$missing" >> "$reports/critical-findings.txt"
  exit 1
fi
printf 'AWS-0067\n' > "$cache/plan.trivyignore"
scan --severity CRITICAL --ignorefile /cache/plan.trivyignore --exit-code 1 > "$reports/critical-findings.txt"
