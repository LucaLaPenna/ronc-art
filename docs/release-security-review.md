# Release pipeline review evidence

Reviewed against main `734b28696e15febe32a7c798cd144cf64966d05f` on 10 December 2026. Source preparation only; no AWS, DNS, settings or launch verification.

## Independent review fixes

- Release state is fetched again after production approval and must retain the
  original event's release ID, stable tag and published status. Deleted/recreated,
  draft or reclassified releases cannot substitute for the approved release.
- Mutable pages are force-uploaded before sync deletion. Restored older archives
  can otherwise have the same file sizes and older timestamps, causing S3 sync
  to skip their bytes. Hashed assets are retained for existing sessions.
- An actual temporary Git repository test covers annotated tags and rejection of
  commits outside main; tests also cover stable SemVer, latest main push checks,
  original successful release-run provenance and artifact expiration.

## Scanner findings reviewed, not silently ignored

The first PR CI run passed the repository's existing critical-finding gates.
Those gates do not mean every scanner finding is resolved:

- Zizmor 1.32.0 offline reports two low-confidence high `cache-poisoning`
  findings for the pinned setup-node v4 steps in production. This is a false
  positive for this pin: v4 restores a package cache only when the `cache` input
  is set, and neither step sets it. v4 has no `package-manager-cache` input.
  See the [pinned action metadata](https://github.com/actions/setup-node/blob/49933ea5288caeca8642d1e84afbd3f7d6820020/action.yml)
  and [implementation](https://github.com/actions/setup-node/blob/49933ea5288caeca8642d1e84afbd3f7d6820020/src/main.ts).
  Reassess caching explicitly when upgrading setup-node; do not carry this
  conclusion over to a new version. No scanner suppression was added.
- Zizmor's low package-install findings concern the pinned npm installation
  pattern already used in CI. Installation runs only in the uncredentialed
  release build, never in the AWS publish job.
- Trivy reports three medium `css-what` advisories, CVE-2026-141399,
  CVE-2026-141400 and CVE-2026-141401, through Astro → svgo/css-select.
  These are build-time SVG/CSS parser risks; static deployment does not execute
  that parser. Dependency remediation remains a separate reviewed update.
- Existing infrastructure findings remain: S3 logging and customer-managed KMS
  keys, CloudFront logging and WAF. Do not add paid resources to silence them.
  Review cost, privacy/retention and threat coverage during the required private
  infrastructure/launch review. Current defaults use encrypted private S3 and
  no WAF; state uses AWS-managed KMS. Nothing here accepts these on the owner's
  behalf or opens a launch gate.

The production build still rejects outstanding content, privacy, cookie,
infrastructure, accessibility and production approvals, missing legal address,
approval reference and real project photographs. Enquiries remain separately
gated. Live OIDC, IAM reads, publish, HTTPS acceptance and immutable rollback
rehearsal require the authorised one-time setup and cannot be claimed from CI.
