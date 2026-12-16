# Release-driven production delivery

Implement the requested single `production` GitHub environment. Manually published
stable `vMAJOR.MINOR.PATCH` releases validate the tag's resolved commit against
current main ancestry and successful main push CI before building without AWS.
The prepare job records the exact commit checked out from main for validation
and the separate commit resolved from the release tag. Both approval checks run
the original validator with fresh tag, ancestry and CI evidence. A merge to main
during approval cannot replace the validator. A moved tag still blocks delivery.
The build, Terraform plan and apply use the release commit. Deployment checks
the prepared artifact against that same commit.

Use immutable GitHub Actions artifacts, selected by numeric ID and original
successful release run, for rollback without rebuilding. Retain for 90 days; this
is a bounded recovery window and avoids extra AWS infrastructure. S3 archival
would offer longer retention but adds storage and IAM setup; mutable release
attachments would need additional immutability configuration.

Infrastructure planning uses the same environment and a separate least-privilege
role. Apply remains an explicit private operator operation against an approved
saved plan, using temporary SSO credentials. This avoids exposing plans in public
Actions or introducing an infrastructure-write role available to release jobs.
No automatic release creation, staging, provisioning, DNS changes or launch.

Environment rules must allow branch `main` and tags `v*`; SemVer, ancestry and CI
validation narrow the broad tag pattern. Exact OIDC subject configuration must be
verified during bootstrap, including GitHub's newer immutable repository IDs.

Implementation: add adversarial release/provenance tests and validation helpers;
replace production workflow; consolidate planning environment and OIDC subject;
write exact bootstrap, release, rollback and private apply instructions; run the
repository checks and independent security review before opening the PR.

## Update: automated apply gate

The owner asked for releases to be fully automated with Terraform apply as the
only manual gate. Delivery now uses an unreviewed `production` environment, and
each release plans infrastructure, then applies changes only after approval in
`production-infrastructure`, whose apply role is unreachable from other jobs.
Plans are encrypted before upload and never printed, because the repository is public.
