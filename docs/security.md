# Security and merge checks

## Validation

Every pull request and push to main runs quality, application security and workflow security checks. The security workflow also runs daily at 04:23 UTC and supports manual dispatch. The jobs fail on scanner errors; no findings are silently ignored.

Findings policy:

- npm audit and Trivy: critical findings block; all lower severities remain visible for review.
- Gitleaks: every detected secret blocks, because exposed credentials are treated as critical.
- Semgrep and Zizmor: report findings without blocking because these configurations do not provide a native critical severity threshold. Scanner execution and configuration errors still block.
- ESLint, Prettier, Astro check, Vitest, source length, build and Actionlint: any failure blocks.

Review all reported findings before production launch. A passing scan is not a declaration of security.

Trivy publishes a CycloneDX SBOM for each scan. Reports and builds are retained for seven days. Gitleaks redacts secret values. Semgrep runs locally in CI, fetches community rules, disables metrics and does not require a cloud account. Zizmor offline mode does not perform GitHub API dependent audits.

Third-party actions are pinned to full commit SHAs. Gitleaks and Trivy CLI images are pinned to published digests; Docker is used only by the CI scanners, not by the application. Actionlint verifies the archive checksum. Semgrep and Zizmor use exact Python package versions in isolated environments; their transitive dependencies are not locked. Review tool upgrades through PRs. Vulnerability databases and Semgrep registry rules are intentionally refreshed.

## Repository merge enforcement

Required checks should be enabled on main when the repository's GitHub plan supports branch protection. Require a pull request, up-to-date branches, passing checks and resolved conversations; prevent force pushes and deletion, including administrator bypass where supported. Do not require independent human approval if there is only one maintainer. The `ci-cd.yaml` workflow runs these required checks in one graph. The final **CI complete** job checks their results, allowing the browser skip label only on pull requests. Daily runs still perform only the four security scans. Preserve these required job names:

- validate
- Secret scanning
- Dependency audit
- Vulnerabilities and infrastructure
- Static security analysis
- Workflow lint
- Workflow security
- Terraform validation
- Responsive browser tests

Until protection is verified, manually check the exact PR head before merging. Do not assume checks are enforced just because workflows run.

GitHub Actions minutes count towards the account allowance, including scheduled scans. No paid scanning service or AWS resources are required by these workflows. Review usage before increasing cadence.

## Future scope

Terraform fmt/validate and Playwright/axe already run in CI. Production planning is separately gated; see [infrastructure planning](infrastructure-planning.md). TFLint and Lighthouse remain possible follow-up work. Do not add blanket scanner suppressions or automatic forced dependency upgrades; document individual exceptions with rationale, expiry and review.
