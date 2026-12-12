# Public repository review — 10 December 2026

Baseline: main `eaa0a365d7b31a2d8a9ae6d13b58463bd08cad1d`.
The five main validation workflows passed at this baseline. Gitleaks scans
checked-out Git history and the working tree with values redacted. That is
evidence for the fetched history, not a guarantee about every fork, deleted
ref, external service or past Actions log.

## Findings and decisions

- No real AWS account identifiers or credentials were found in the reviewed
  workflow, Terraform and example configuration. Domain names and approved
  business content are intentionally public. Bucket and role naming patterns
  are identifiers, not credentials.
- Account-specific workflow configuration currently uses repository variables.
  Move it to environment secrets in the next PR; never create permanent AWS keys.
- PR validation uses `pull_request`, read-only tokens, pinned actions and no
  AWS environment. No `pull_request_target`, privileged `workflow_run` bridge
  or execution of PR code with AWS credentials is present.
- Preview publishes a reviewed static artifact without executing its contents.
  It accepts same-repository PRs only. Production builds an approved main SHA
  in a job without AWS credentials before the gated publishing job.
- IAM trust uses exact repository/environment subjects and the STS audience.
  A fork has a different subject. Environment subjects do not contain a branch:
  main-only environment restrictions remain essential.
- State, plan JSON, email addresses, enquiry data and local backend configuration
  must stay out of public commits, artifacts, PR comments and logs. Ignore
  additional backend and plan filenames; Git ignores do not protect tracked files.
- CODEOWNERS identifies sensitive review paths. It does not enforce approvals.

## Settings requiring owner verification

The integration returned HTTP 403 for main branch protection. Environment
protections, secret presence, fork approval policy, push protection and historic
artifact contents have **not** been verified. Do not treat missing access as a
disabled setting or as evidence that protection exists.

Before enabling either deployment switch, verify main rules require PRs, all
mandatory checks and resolved conversations; prevent force pushes and deletion.
For current production settings, follow [protected configuration](github-environments.md):
one `production` environment, selected **branch** `main` and selected **tag** `v*`,
required reviewers and prevention of self-review/bypass where supported. The
release workflow additionally verifies ancestry and CI. Optional AWS preview stays
disabled; if separately authorised, restrict its environment to main. If enforceable
approval is unavailable, leave delivery disabled.
Require approval for workflows from outside collaborators and restrict who can
change workflows, environments and their secrets. Never approve an untrusted
workflow merely because its application tests passed.

If a real credential is ever found: revoke/rotate it first, investigate use,
remove affected logs/artifacts and coordinate any history rewrite separately.
Removing a value from the latest commit does not remove its exposure.
