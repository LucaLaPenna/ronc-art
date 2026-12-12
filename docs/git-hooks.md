# Local secret protection

Git uses the versioned `.githooks` directory. Before a commit, Gitleaks scans
only staged changes. Before a push, it scans all reachable local history,
including merge resolutions and every commit supplied to a push, even when no
local branch references it. This includes secrets subsequently deleted. Findings are
redacted. Missing scanners and scan errors block the operation.

## Setup

Use the project inside WSL on Windows, or on Linux/macOS. Install Node and npm
as described in the README, then run:

```sh
npm ci
npm run hooks:install
```

The installer downloads Gitleaks 8.30.1 from its official GitHub release,
verifies a pinned SHA-256 checksum, and installs it in the ignored `.tools`
directory. This matches the scanner version used by CI. Review both pins when
updating the version. No administrator access or global installation is needed.

`npm ci` and `npm install` register the hooks automatically in developer
checkouts through `prepare`; the scanner installation is explicit. Existing
custom hooks are never overwritten or disabled. Automatic registration warns and
leaves conflicting hook configurations untouched; explicit `hooks:install` fails
until the conflict is addressed. CI skips automatic local hook setup. Every new clone
needs setup because Git does not automatically activate cloned hooks.

## Checks

```sh
npm run secrets:scan
npm run test:hooks
```

The hook tests require Python 3. They use disposable repositories and a
synthetic token to check clean commits, staged-only scanning, redaction,
missing-scanner blocking and push protection after a secret was deleted.

Hooks are a local backstop, not a guarantee: Git hooks can be bypassed, and
GitHub web/API commits do not run them. Keep CI secret scanning and enable
GitHub push protection where available. Never put real credentials into tests.
If a real credential is detected, remove it and revoke or rotate it; deleting
it from the latest file does not remove it from history.
