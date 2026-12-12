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
  history|push)
    # Include merge-resolution patches and commits removed from the latest tree.
    options='--all --full-history -m'
    if [ "$1" = push ]; then
      while read -r local_ref local_sha remote_ref remote_sha; do
        case "$local_sha" in
          ''|*[!0-9a-fA-F]*) echo 'Invalid pre-push commit ID.' >&2; exit 2 ;;
        esac
        case "$local_sha" in *[!0]*) options="$options $local_sha" ;; esac
      done
    fi
    exec "$scanner" git "--log-opts=$options" --redact=100 --no-banner --exit-code=1 .
    ;;
  *)
    echo 'Usage: scanSecrets.sh staged|history' >&2
    exit 2
    ;;
esac
