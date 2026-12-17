# Production delivery and rollback

Delivery remains inactive until explicitly authorised. No AWS or DNS operation
is performed by merging this change. The private S3 origin, disabled-by-default
CloudFront distribution, public content checks and `release-approval.json` gates
remain in place. See [bootstrap](aws-bootstrap.md), [GitHub protections](github-environments.md),
[private infrastructure review](infrastructure-planning.md) and [launch evidence](production-launch-evidence.md).

## Publish a versioned release

1. Merge the reviewed changes into main. Wait for a successful **push** run of
   `ci-cd.yaml` for the exact commit. PR checks alone do not qualify.
2. Complete the existing content/privacy/accessibility/infrastructure/production
   approvals honestly through review. Enquiries retain their separate approval.
   Complete the authorised launch/DNS work and acceptance prerequisites before
   enabling repository variable `PRODUCTION_DEPLOYMENT_ENABLED=true`.
3. In GitHub → Releases → Draft a new release, enter a new stable SemVer tag
   (initially `v1.0.0`, then `v1.0.1`, `v1.1.0`, etc.), target **main**, add
   notes and **Publish release**; everything after that is automatic, apart from
   approving infrastructure changes. Leave “Set as a pre-release” unchecked.
   Pushing a bare tag, or saving a draft, does not deploy: the release must be published.
   Tags must point to commits containing this workflow. Use a human UI session
   or authorised human CLI token; releases created with a workflow's
   `GITHUB_TOKEN` do not trigger another workflow. No release automation is added.
4. **Deploy production release** resolves annotated/lightweight tags, verifies
   main ancestry and the latest exact-commit CI/CD push run, and builds
   public content without AWS credentials. Drafts/pre-releases, malformed tags,
   off-main commits and incomplete/failed CI cannot deploy. Failed validation
   can be rerun after CI finishes; do not move the tag. Build/artifact upload
   reruns after an artifact already exists fail closed: use a new version.
5. **Infrastructure plan** runs Terraform from the release commit with the read-only
   plan role. Without changes, the apply step is skipped. With changes, the run
   summary lists only resource addresses and actions; the plan is encrypted with
   `TF_PLAN_PASSPHRASE` before upload and Terraform output never reaches public logs.
   The owner reviews and approves **production-infrastructure**; the apply job
   decrypts and applies exactly that saved plan (Terraform rejects stale plans).
   On plan or apply failure, the summary shows only recognised resource names
   and fixed error categories. Raw diagnostics stay private and are deleted
   during cleanup. For access denials, check CloudTrail in the deployment
   region and the global IAM events in us-east-1. Inspect the failed event's
   responseElements privately. After a partial apply, reconcile state and
   review a fresh plan before retrying.
   Rejecting the approval stops the release before any website upload.
6. The publish job then runs without manual approval. It rechecks trust, downloads that
   exact immutable artifact ID, verifies the archive checksum/manifest/public
   files, obtains 15-minute OIDC credentials and uploads assets before pages.
   No dependencies or source build execute in the credentialed job.
7. The job waits for CloudFront invalidation, then verifies HTTPS
   `https://ronc-art.co.uk/release.json` contains the intended tag and SHA.
   This smoke check supplements the full [launch checks](launch.md); it does not
   prove enquiry delivery, every route or legal/content acceptance.
8. Record tag, SHA, run URL/ID, artifact ID/digest/expiry, configuration version,
   operator and acceptance evidence privately. Never mark a partial upload,
   failed invalidation or failed smoke check successful.

Merging main, pushing a tag, drafting/editing a release, or running Terraform
planning does not deploy. New versions are selected manually; `package.json` is
not automatically bumped and is not the production deployment identity.

## Roll back without rebuilding

In Actions → **Deploy production release** → Run workflow, select branch **main**,
enter `release_tag` and the numeric `release_run_id` from that release's original
successful deployment (`…/actions/runs/123456` → `123456`). Rollback skips
Terraform and does not wait for approval.

The workflow requires a still-published stable release whose resolved commit is
on trusted main with successful CI, and exactly one unexpired `production-release`
artifact from a successful **release** run of this repository's `production.yml`.
It selects the immutable numeric artifact ID, checks SHA/tag/checksum, and
publishes those exact bytes. A PR artifact, ordinary preview build, failed run,
rollback run, mismatched tag/commit, deleted artifact or expired artifact fails
closed. Keep the original successful release run; a rollback run is not a new
archive source. Rehearse after at least two approved releases exist.

Artifacts are retained for **90 days**, subject to repository retention settings,
and can be deleted by administrators. They are immutable by ID, not permanent
backups. There is no rebuild fallback. If the required artifact is unavailable,
stop and use a separately approved recovery plan or publish a newly reviewed
release. Longer-term private S3 archiving can be added with separate approval;
this implementation needs no extra bucket or staging resources. Only public
website files and release identity metadata are uploaded to GitHub artifacts.

Uploads are not atomic. A failed publish may leave mixed pages; use the same
approved artifact to recover, or a known good original release. If the original
release run failed, its artifact is intentionally not accepted as a rollback
source: recover with a previous successful release or a newly reviewed version.
Hashed `_astro` assets remain for open sessions; pages sync with deletion.
Do not delete old hashed assets during an incident. Website S3 versioning has a
30-day non-current retention window and is a separate recovery mechanism.

Rollback does not revert infrastructure, DNS, certificates, SES or secrets.
Turn the repository delivery switch off to block new jobs; it does not stop
in-flight AWS commands or disable an already serving site. Infrastructure and
static delivery share a concurrency group; coordinate private operator sessions
separately. GitHub concurrency keeps at most one pending run and may replace a
pending run when another is queued, so publish/recover one release at a time.
