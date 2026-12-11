# Ronc Art media storage

This Terraform configuration owns the permanent S3 media bucket. Keep its state separate from the website deployment state. Configure a durable remote backend before applying. Do not run Terraform destroy on this configuration.

The bucket is private, versioned and encrypted. Its lifecycle protection and force_destroy setting prevent ordinary accidental destruction, but do not replace backups or AWS IAM safeguards.

## Object key convention

Use `outdoor/001-patio/before/` and `outdoor/001-patio/after/` for the first completed patio project. Other examples are `indoor/001-kitchen/before/`, `indoor/001-kitchen/after/` and `indoor/001-flooring/after/`.

Numbering restarts independently for each project type. Each before or after prefix may contain both photos and videos. S3 prefixes are not physical directories and do not need to be created in advance.

## Provisioning

1. Configure a dedicated, persistent Terraform state backend.
2. Choose a globally unique bucket name and run `terraform init`.
3. Run `terraform plan -var="bucket_name=YOUR_UNIQUE_BUCKET_NAME"` and review it.
4. Run `terraform apply` with the same variable.
5. Set up CloudFront with Origin Access Control and a narrowly scoped S3 bucket policy before serving public media. Do not make the S3 bucket public.
6. Configure the website's `PUBLIC_MEDIA_BASE_URL` to the CloudFront origin URL in Netlify previews and production.
7. Upload optimised media using the project prefixes. Retain source quality media in a separate protected backup.

CloudFront, backup storage and remote Terraform backend are not provisioned by this module. The media URLs will not resolve until those steps and media uploads are complete.
