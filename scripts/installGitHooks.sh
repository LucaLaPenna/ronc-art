#!/bin/sh
set -eu

if [ "${CI:-}" = 'true' ]; then exit 0; fi
root=$(git rev-parse --show-toplevel)
cd "$root"

existing=$(git config --get core.hooksPath || true)
conflict() {
  echo "Hooks not changed: $1" >&2
  if [ "$automatic" = true ]; then exit 0; fi
  exit 1
}
automatic=false
if [ "${1:-}" = '--hooks-only' ]; then automatic=true; fi
if [ -n "$existing" ] && [ "$existing" != '.githooks' ]; then
  conflict "an existing hooks directory is configured: $existing"
fi
if [ -z "$existing" ]; then
  hooks_directory=$(git rev-parse --git-path hooks)
  for old_hook in "$hooks_directory"/*; do
    case "$old_hook" in *.sample) continue ;; esac
    if [ -f "$old_hook" ] && [ -x "$old_hook" ]; then
      conflict "review existing $old_hook before installing."
    fi
  done
fi

if [ "${1:-}" != '--hooks-only' ]; then
  version='8.30.1'
  platform="$(uname -s)-$(uname -m)"
  case "$platform" in
    Linux-x86_64) target='linux_x64'; checksum='551f6fc83ea457d62a0d98237cbad105af8d557003051f41f3e7ca7b3f2470eb' ;;
    Linux-aarch64|Linux-arm64) target='linux_arm64'; checksum='e4a487ee7ccd7d3a7f7ec08657610aa3606637dab924210b3aee62570fb4b080' ;;
    Darwin-arm64) target='darwin_arm64'; checksum='b40ab0ae55c505963e365f271a8d3846efbc170aa17f2607f13df610a9aeb6a5' ;;
    Darwin-x86_64) target='darwin_x64'; checksum='dfe101a4db2255fc85120ac7f3d25e4342c3c20cf749f2c20a18081af1952709' ;;
    *) echo 'Use the project inside WSL on Windows, or Linux/macOS.' >&2; exit 1 ;;
  esac
  scanner_version=$(.tools/gitleaks version 2>/dev/null || true)
  if [ "$scanner_version" != "$version" ]; then
    temporary=$(mktemp -d)
    trap 'rm -rf -- "$temporary"' EXIT HUP INT TERM
    archive="gitleaks_${version}_${target}.tar.gz"
    curl --fail --location --silent --show-error --proto '=https' --tlsv1.2 \
      "https://github.com/gitleaks/gitleaks/releases/download/v${version}/${archive}" \
      --output "$temporary/$archive"
    if command -v sha256sum >/dev/null 2>&1; then
      actual=$(sha256sum "$temporary/$archive" | cut -d ' ' -f 1)
    else
      actual=$(shasum -a 256 "$temporary/$archive" | cut -d ' ' -f 1)
    fi
    if [ "$actual" != "$checksum" ]; then
      echo 'Scanner download checksum failed; nothing was installed.' >&2
      exit 1
    fi
    tar -xzf "$temporary/$archive" -C "$temporary" gitleaks
    mkdir -p .tools
    install -m 755 "$temporary/gitleaks" .tools/gitleaks
  fi
fi

chmod +x .githooks/pre-commit .githooks/pre-push
git config --local core.hooksPath .githooks
echo 'Secret-scanning commit and push hooks enabled for this checkout.'
if [ ! -x .tools/gitleaks ]; then
  echo 'Run npm run hooks:install before committing to install the scanner.'
fi
