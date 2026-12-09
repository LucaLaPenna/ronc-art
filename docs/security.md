# Security and merge checks

## Validation

Every pull request and push to main runs quality, application security and workflow security checks. The security workflow also runs daily at 04:23 UTC and supports manual dispatch. The jobs fail on scanner errors; no findings are silently ignored.

| Check                                                                                       | Failure threshold                  |
| ------------------------------------------------------------------------------------------- | ---------------------------------- |
| ESLint, Prettier, Astro check, Vitest, source length, build                                 | Any failure                        |
| Gitleaks (full reachable Git history and working tree)                                      | Any secret                         |
| npm audit                                                                                   | High or critical                   |
| Trivy repository scan (including development dependencies and infrastructure configuration) | High or critical                   |
| Semgrep community default rules                                                             | Any reported finding or scan error |
| Actionlint                                                                                  | Any error                          |
| Zizmor offline workflow audits                                                              | Medium or higher                   |

Trivy publishes a CycloneDX SBOM for each scan. Reports and builds are retained for seven days. Gitleaks redacts secret values. Semgrep runs locally in CI, fetches community rules, disables metrics and does not require a cloud account. Zizmor offline mode does not perform GitHub API dependent audits.

Third-party actions are pinned to full commit SHAs. Gitleaks and Trivy CLI images are pinned to published digests; Docker is used only by the CI scanners, not by the application. Actionlint verifies the archive checksum. Semgrep and Zizmor use exact Python package versions in isolated environments; their transitive dependencies are not locked. Review tool upgrades through PRs. Vulnerability databases and Semgrep registry rules are intentionally refreshed.

## Repository merge enforcement

Required checks should be enabled on main when the repository's GitHub plan supports private branch protection. Require a pull request, up-to-date branches, passing checks and resolved conversations; prevent force pushes and deletion, including administrator bypass where supported. Do not require independent human approval if there is only one maintainer. Require these job names:

- validate
- Secret scanning
- Dependency audit
- Vulnerabilities and infrastructure
- Static security analysis
- Workflow lint
- Workflow security

Until protection is verified, manually check the exact PR head before merging. Do not assume checks are enforced just because workflows run.

GitHub Actions minutes count towards the account allowance, including scheduled scans. No paid scanning service or AWS resources are required by these workflows. Review usage before increasing cadence.

## Future scope

Add Terraform fmt, validate, TFLint and plan scanning once Terraform files exist. Add Playwright, axe and Lighthouse once the website is ready for browser tests. Do not add blanket scanner suppressions or automatic forced dependency upgrades; document individual exceptions with rationale, expiry and review.
