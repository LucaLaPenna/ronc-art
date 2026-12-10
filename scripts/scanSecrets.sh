#!/bin/sh
set -eu

root=$(git rev-parse --show-toplevel)
scanner="$root/.tools/gitleaks"
if [ ! -x "$scanner" ]; then
  echo 'Secret scan blocked: run npm run hooks:install to install Gitleaks.' >&2
  exit 1
fi

cd "$root"
case "${1:-}" in
  staged)
    exec "$scanner" git --staged --redact=100 --no-banner --exit-code=1 .
    ;;
  history)
    # Scan every reachable local commit, including secrets removed in later commits.
    exec "$scanner" git --log-opts=--all --redact=100 --no-banner --exit-code=1 .
    ;;
  *)
    echo 'Usage: scanSecrets.sh staged|history' >&2
    exit 2
    ;;
esac
