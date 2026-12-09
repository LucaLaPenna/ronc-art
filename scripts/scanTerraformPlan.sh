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
scan --severity CRITICAL --exit-code 1 > "$reports/critical-findings.txt"
