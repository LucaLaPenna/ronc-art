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
5. Merge reviewed changes to main after CI passes. Run the `Deploy infrastructure` GitHub Actions workflow with `plan`. Review the plan privately before separately selecting `apply`. The workflow does not upload Terraform plans or state as public artifacts.
6. Retrieve the CloudFront domain from Terraform output, and set `PUBLIC_MEDIA_BASE_URL=https://CLOUDFRONT_DOMAIN` in Netlify preview environment settings. It is not a secret.
7. Upload optimised media to the private S3 bucket using the before/after paths. Verify URLs and performance in a preview pull request.

The Terraform root must use `media/terraform.tfstate` in the persistent state bucket. Do not reuse the website production state key. The state backend and OIDC role are prerequisites and are not created by this media root.

## Release boundaries

Deploying media infrastructure does not publish the website. The public website release remains independently gated. No live content is uploaded by this Terraform configuration. CloudFront will return missing object errors until media files are uploaded.

## Costs and safeguards

CloudFront and S3 are usage billed. Monitor the account budget and enable cost alerts before apply. Keep the origin private and verify the OAC bucket policy. Set up an independently protected media backup before relying on the bucket as the only copy.

## Public repository precautions

The repository and workflow YAML are public. Do not commit state, plans, access keys, tokens, customer data or real media. The GitHub Actions workflow requires OIDC and never exports a saved plan. Restrict the GitHub `infrastructure` environment to the protected `main` branch and configure required reviewers before enabling the workflow. Check whether your GitHub plan supports environment reviewers; if not, keep `MEDIA_INFRASTRUCTURE_ENABLED` disabled until an alternative approval mechanism is implemented. Running `plan` and `apply` separately generates a fresh plan on each run; an approved plan is not automatically identical to a later plan. Inspect and approve the actual apply operation.

The bootstrap role is scoped to media resources and its state key. Existing production delivery uses a different IAM role; do not reuse its `AWS_DEPLOY_ROLE_ARN` secret. Use `MEDIA_DEPLOY_ROLE_ARN` for this workflow.
