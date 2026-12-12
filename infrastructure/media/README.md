# Persistent project media

A separate Terraform root, with its own state key, for the project photographs and videos the website shows. Destroying the preview or production website roots never touches it, and the bucket itself refuses `terraform destroy` because of `prevent_destroy`.

It creates:

- a private, encrypted, versioned S3 bucket, `ronc-art-media-<account id>`, that denies non-TLS access;
- a CloudFront distribution with Origin Access Control, which is the only reader of the bucket;
- a lifecycle rule that keeps replaced or deleted versions for 90 days, so a mistaken upload or delete can be recovered.

It does not deploy the website, and it uploads no media.

## Apply (authorised operator only)

The state bucket from `infrastructure/bootstrap` must exist first. See the [bootstrap runbook](../../docs/aws-bootstrap.md). From the repository root, with approved AWS credentials for the account:

```sh
cp infrastructure/media/backend.media.hcl.example infrastructure/media/backend.media.hcl
# Edit backend.media.hcl and replace REPLACE_ACCOUNT_ID.
terraform -chdir=infrastructure/media init -backend-config=backend.media.hcl
terraform -chdir=infrastructure/media plan -var="aws_account_id=<account id>" -out=media.tfplan
# Review the plan, then apply exactly that plan.
terraform -chdir=infrastructure/media apply media.tfplan
terraform -chdir=infrastructure/media output
```

`backend.media.hcl`, plan files and state are ignored by Git. Never commit them.

## Point the website at the media

Set `PUBLIC_MEDIA_BASE_URL` to the `media_base_url` output (for example `https://d1234abcd.cloudfront.net`):

- locally in `.env.local`, then restart `npm run dev`;
- in the build environment of any preview or production deployment, then rebuild.

It is a public URL, not a credential. In code, build media addresses with `mediaUrl()` from `src/data/media.ts`, for example `mediaUrl('outdoor/001-patio/after/patio-finished.webp')`. The CloudFront origin is added to the site's `img-src` and `media-src` content security policy automatically.

## Upload media

Use key prefixes by project type and number, with before and after folders:

```text
outdoor/001-patio/before/garden.webp
outdoor/001-patio/after/patio-finished.webp
outdoor/001-patio/after/patio-walkthrough.mp4
indoor/001-kitchen/after/...
```

Upload optimised WebP images and MP4 videos, for example:

```sh
aws s3 sync ./media/outdoor s3://ronc-art-media-<account id>/outdoor \
  --exclude "*" --include "*.webp" --content-type image/webp \
  --cache-control "public, max-age=31536000, immutable"
aws s3 sync ./media/outdoor s3://ronc-art-media-<account id>/outdoor \
  --exclude "*" --include "*.mp4" --content-type video/mp4 \
  --cache-control "public, max-age=31536000, immutable"
```

Files are cached for a year, so never overwrite a published file. Upload a new name and change the reference instead. Check each CloudFront URL returns the file before relying on it. Keep the bucket private: a missing image is fixed by the right key or content type, never by making the bucket public.

Upload only genuine photographs with the client's permission, and strip location metadata first. Versioning is not a backup: keep the originals somewhere independent as well.

## Cost

S3 storage and CloudFront delivery are usage billed. `PriceClass_100` limits delivery to the cheapest edge locations, which cover the UK. Set up budget alerts before applying.
