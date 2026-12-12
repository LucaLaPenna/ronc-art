# Persistent Ronc Art media

This is a separate Terraform root from the website and bootstrap roots. It creates a private, encrypted, versioned S3 media bucket, CloudFront distribution and Origin Access Control. The bucket cannot be destroyed through ordinary Terraform destroy because prevent_destroy is enabled.

## Naming

Use `outdoor/001-patio/before/` and `outdoor/001-patio/after/`. Photos and videos may coexist. Other types use independent numbering, such as `indoor/001-kitchen/` and `indoor/001-flooring/`. These are S3 key prefixes, not directories that need provisioning.

Never overwrite a published object when reviewing a new design. Upload a uniquely named replacement and change the reference in the pull request. Preserve original media separately as a protected backup. S3 versioning alone is not an independent backup.

## Before first deployment

1. Bootstrap `infrastructure/bootstrap` with a reviewed private plan. Preserve its local bootstrap state securely.
2. The bootstrap Terraform also creates the GitHub OIDC provider and restricted `ronc-art-deploy` role. If an OIDC provider already exists in this AWS account, set `create_github_oidc_provider=false` before the first bootstrap plan. Verify that the provider is owned and maintained elsewhere.
3. Create the protected GitHub environment `infrastructure` with required reviewers. Restrict deployment branches to `main`.
4. Set repository variables `AWS_ACCOUNT_ID`, `TF_STATE_BUCKET`, `MEDIA_BUCKET_NAME`, `MEDIA_DEPLOY_ROLE_ARN` and `MEDIA_INFRASTRUCTURE_ENABLED=true`. Use the expected bucket names `ronc-art-state` and `ronc-art-media`.
5. Merge reviewed changes to main after CI passes. The `Deploy infrastructure` workflow supports planning only; it has no apply operation. An authorised operator must generate and review a private saved plan, obtain approval, and apply that exact plan in a separate approved session. The workflow does not upload Terraform plans or state as public artifacts.
6. Retrieve `media_base_url` from Terraform output. Set `PUBLIC_MEDIA_BASE_URL` to that same HTTPS URL in both the local `.env.local` file and the preview/production build environment. Restart the development server or rebuild the deployed site after changing it. The URL is public configuration, not an AWS credential.
7. Upload optimised media to the private S3 bucket using the before/after paths. Verify URLs and performance in a preview pull request.

The website expects these seven object keys for the patio:

```text
outdoor/001-patio/after/patio-finished.webp
outdoor/001-patio/after/side-path-finished.webp
outdoor/001-patio/after/patio-walkthrough.mp4
outdoor/001-patio/after/entrance-walkthrough.mp4
outdoor/001-patio/before/garden.webp
outdoor/001-patio/before/side-path.webp
outdoor/001-patio/before/side-entrance.webp
```

Store WebP images as `image/webp` and MP4 videos as `video/mp4`. Check each
CloudFront URL returns the expected content before verifying the homepage and
project gallery in the browser. The S3 bucket must stay private; making it public
is not a fix for a missing object, incorrect key or OAC policy.

Until the infrastructure exists, the objects are uploaded and the URL is set,
the website has media references but no hosted patio files to display. Passing
code checks does not establish that these external files are available.

The Terraform root must use `media/terraform.tfstate` in the persistent state bucket. Do not reuse the website production state key. The state backend and OIDC role are prerequisites and are not created by this media root.

## Release boundaries

Deploying media infrastructure does not publish the website. The public website release remains independently gated. No live content is uploaded by this Terraform configuration. CloudFront will return missing object errors until media files are uploaded.

## Costs and safeguards

CloudFront and S3 are usage billed. Monitor the account budget and enable cost alerts before apply. Keep the origin private and verify the OAC bucket policy. Set up an independently protected media backup before relying on the bucket as the only copy.

## Public repository precautions

The repository and workflow YAML are public. Do not commit state, plans, access keys, tokens, customer data or real media. The GitHub Actions workflow requires OIDC and never exports a saved plan. Restrict the GitHub `infrastructure` environment to the protected `main` branch and configure required reviewers before enabling the workflow. Check whether your GitHub plan supports environment reviewers; if not, keep `MEDIA_INFRASTRUCTURE_ENABLED` disabled until an alternative approval mechanism is implemented. An approved saved plan is not automatically identical to a later plan. Apply only the exact privately reviewed file in an authorised operator session.

The bootstrap role is scoped to media resources and its state key. Existing production delivery uses a different IAM role; do not reuse its `AWS_DEPLOY_ROLE_ARN` secret. Use `MEDIA_DEPLOY_ROLE_ARN` for this workflow.
