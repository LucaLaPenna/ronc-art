# Persistent Ronc Art media

This is a separate Terraform root from the website and bootstrap roots. It creates a private, encrypted, versioned S3 media bucket, CloudFront distribution and Origin Access Control. The bucket cannot be destroyed through ordinary Terraform destroy because prevent_destroy is enabled.

## Naming

Use `outdoor/001-patio/before/` and `outdoor/001-patio/after/`. Photos and videos may coexist. Other types use independent numbering, such as `indoor/001-kitchen/` and `indoor/001-flooring/`. These are S3 key prefixes, not directories that need provisioning.

Never overwrite a published object when reviewing a new design. Upload a uniquely named replacement and change the reference in the pull request. Preserve original media separately as a protected backup. S3 versioning alone is not an independent backup.

## Before first deployment

1. Bootstrap `infrastructure/bootstrap` with a reviewed private plan. Preserve its local bootstrap state securely.
2. Configure the AWS GitHub OIDC provider and the restricted `ronc-art-media-terraform` IAM role, allowing access only from the protected `media-infrastructure` GitHub environment on `main`.
3. Create the protected GitHub environment `media-infrastructure` with required reviewers. Restrict deployment branches to `main`.
4. Set repository variables `AWS_ACCOUNT_ID`, `TF_STATE_BUCKET`, `TF_MEDIA_BUCKET`, `AWS_MEDIA_TERRAFORM_ROLE_ARN` and `MEDIA_INFRASTRUCTURE_ENABLED=true`. Use the expected bucket names `ronc-art-terraform-state-ACCOUNT_ID` and `ronc-art-media-ACCOUNT_ID`.
5. Merge reviewed changes to main after CI passes. Run the `Media infrastructure` GitHub Actions workflow with `plan`. Review the plan privately before separately selecting `apply`. The workflow does not upload Terraform plans or state as public artifacts.
6. Retrieve the CloudFront domain from Terraform output, and set `PUBLIC_MEDIA_BASE_URL=https://CLOUDFRONT_DOMAIN` in Netlify preview environment settings. It is not a secret.
7. Upload optimised media to the private S3 bucket using the before/after paths. Verify URLs and performance in a preview pull request.

The Terraform root must use `media/terraform.tfstate` in the persistent state bucket. Do not reuse the website production state key. The state backend and OIDC role are prerequisites and are not created by this media root.

## Release boundaries

Deploying media infrastructure does not publish the website. The public website release remains independently gated. No live content is uploaded by this Terraform configuration. CloudFront will return missing object errors until media files are uploaded.

## Costs and safeguards

CloudFront and S3 are usage billed. Monitor the account budget and enable cost alerts before apply. Keep the origin private and verify the OAC bucket policy. Set up an independently protected media backup before relying on the bucket as the only copy.
