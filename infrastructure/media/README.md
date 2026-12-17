# Persistent project media

A separate Terraform root, with its own state key `media/terraform.tfstate`, for the project photographs and videos the website shows. Destroying the preview or production website roots never touches it, and the bucket itself refuses `terraform destroy` because of `prevent_destroy`. Deploying it does not publish the website.

It creates:

- a private, encrypted, versioned S3 bucket, `ronc-art-media` by default, that denies non-TLS access;
- a CloudFront distribution with Origin Access Control, the only reader of the bucket, limited to the `outdoor/` and `indoor/` prefixes;
- a lifecycle rule that keeps replaced or deleted versions for 90 days, so a mistaken upload or delete can be recovered.

It uploads no media. CloudFront returns errors for missing objects until files are uploaded.

## Apply

The state bucket `ronc-art-state` from `infrastructure/bootstrap` must exist first. See the [bootstrap runbook](../../docs/aws-bootstrap.md).

### Authorised operator session

From the repository root, with approved, non-root AWS credentials:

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

### GitHub Actions planning

The bootstrap root also creates the GitHub OIDC provider and the restricted `ronc-art-deploy` role. If the account already has a GitHub OIDC provider, set `create_github_oidc_provider=false` before the first bootstrap plan. To plan from the `Deploy infrastructure` workflow:

1. Create the protected GitHub environment `infrastructure` with required reviewers, restricted to `main`.
2. Set repository variables `AWS_ACCOUNT_ID`, `TF_STATE_BUCKET=ronc-art-state`, `MEDIA_BUCKET_NAME=ronc-art-media`, `MEDIA_DEPLOY_ROLE_ARN` and `MEDIA_INFRASTRUCTURE_ENABLED=true`.

The workflow only plans and scans; it has no apply step and never uploads plans or state. If your GitHub plan does not support environment reviewers, keep `MEDIA_INFRASTRUCTURE_ENABLED` disabled. Do not reuse the production `AWS_DEPLOY_ROLE_ARN`.

## Point the website at the media

Set `PUBLIC_MEDIA_BASE_URL` to the `media_base_url` output (for example `https://d1234abcd.cloudfront.net`):

- locally in `.env.local`, then restart `npm run dev`;
- in the build environment of any preview or production deployment, then rebuild.

It is a public URL, not a credential. Build media addresses with `mediaUrl()` from `src/data/media.ts`. The CloudFront origin is added to the site's `img-src` and `media-src` content security policy automatically, and a non-HTTPS value fails the build.

## Upload media

Use key prefixes by project type and number, with before and after folders. The patio project expects:

```text
outdoor/001-patio/after/patio-finished.webp
outdoor/001-patio/after/side-path-finished.webp
outdoor/001-patio/after/patio-walkthrough-v2.mp4
outdoor/001-patio/after/entrance-walkthrough-v2.mp4
outdoor/001-patio/before/garden.webp
outdoor/001-patio/before/side-path.webp
outdoor/001-patio/before/side-entrance.webp
```

The bathroom tiling project expects:

```text
indoor/001-bathroom-tiling/after/shower-room-finished.webp
indoor/001-bathroom-tiling/before/bathroom-with-bath.webp
indoor/001-bathroom-tiling/after/shower-room-walkthrough.mp4
indoor/001-bathroom-tiling/before/bathroom-with-bath.mp4
indoor/001-bathroom-tiling/during/shower-room-tiling.webp
indoor/001-bathroom-tiling/before/shower-room-stripped-out.webp
indoor/001-bathroom-tiling/before/shower-tray-area.webp
```

The second patio project expects:

```text
outdoor/002-patio/after/patio-finished.webp
outdoor/002-patio/after/side-path-finished.webp
outdoor/002-patio/after/patio-from-doors.webp
outdoor/002-patio/after/patio-and-path-walkthrough-v2.mp4
outdoor/002-patio/during/patio-base-levelled.webp
outdoor/002-patio/during/patio-slabs-being-laid-v2.mp4
outdoor/002-patio/before/house-wall-dug-out.webp
outdoor/002-patio/before/garden-cleared.webp
outdoor/002-patio/before/old-patio-lifted.webp
outdoor/002-patio/before/side-garden-cleared.webp
```

The kitchen tiling project expects:

```text
indoor/002-kitchen-tiling/after/hob-splashback-finished.webp
indoor/002-kitchen-tiling/after/sink-splashback-finished.webp
indoor/002-kitchen-tiling/before/splashback-stripped.webp
indoor/002-kitchen-tiling/during/splashback-tiling.mp4
```

The bathroom renovation project, which has videos only, expects:

```text
indoor/003-bathroom-renovation/before/bathroom-before.mp4
indoor/003-bathroom-renovation/before/bathroom-before.webp
indoor/003-bathroom-renovation/after/bathroom-walkthrough.mp4
indoor/003-bathroom-renovation/after/bathroom-finished.webp
```

The full bathroom renovation project, a single video, expects:

```text
indoor/004-bathroom-renovation/after/bathroom-before-and-after-v2.mp4
indoor/004-bathroom-renovation/after/bathroom-finished-enhanced.webp
```

The staircase renovation project expects:

```text
indoor/005-stairs-renovation/before/stairs-stripped.webp
indoor/005-stairs-renovation/during/stairs-tiling-v2.mp4
indoor/005-stairs-renovation/after/stairs-finished.webp
```

The geometric tile kitchen splashback project, a single video, expects:

```text
indoor/006-kitchen-splashback/after/splashback-finished.mp4
indoor/006-kitchen-splashback/after/splashback-finished.webp
```

The brick-style kitchen splashback project, a single video, expects:

```text
indoor/007-kitchen-tiling/after/kitchen-splashback-walkthrough.mp4
indoor/007-kitchen-tiling/after/kitchen-splashback-finished.webp
```

Phone videos must be re-encoded before upload. Originals are usually HEVC, which many browsers cannot play, and store portrait orientation as a rotation flag, which some mobile browsers ignore, so the video shows sideways. Bake the rotation in, use H.264 and drop audio and metadata:

```sh
ffmpeg -i original.mp4 -map 0:v:0 -an -vf "scale=720:-2,fps=30" \
  -c:v libx264 -preset slow -crf 23 -pix_fmt yuv420p \
  -map_metadata -1 -metadata:s:v:0 rotate=0 -movflags +faststart output.mp4
ffprobe -v error -show_streams output.mp4 | grep -E "codec_name|width|height|rotat"
```

The check should show `h264`, a portrait size such as 720x1280 for a portrait video, and no rotation.

Other types number independently, such as `indoor/001-kitchen/`. Upload optimised WebP images and MP4 videos with the right content type:

```sh
aws s3 sync ./media/outdoor s3://ronc-art-media/outdoor \
  --exclude "*" --include "*.webp" --content-type image/webp \
  --cache-control "public, max-age=31536000, immutable"
aws s3 sync ./media/outdoor s3://ronc-art-media/outdoor \
  --exclude "*" --include "*.mp4" --content-type video/mp4 \
  --cache-control "public, max-age=31536000, immutable"
```

Files are cached for a year, so never overwrite a published file. Upload a new name and change the reference instead. Check each CloudFront URL returns the file, then check the homepage and gallery in a preview. Keep the bucket private: a missing image is fixed by the right key, content type or OAC policy, never by making the bucket public.

Upload only genuine photographs with the client's permission, and strip location metadata first. Versioning is not a backup: keep the originals somewhere independent as well.

## Public repository precautions

The repository and workflow YAML are public. Never commit state, plans, backend configuration with account IDs, access keys, tokens, customer data or original media. Credentials come only from the operator's local AWS profile or GitHub OIDC.

## Cost

S3 storage and CloudFront delivery are usage billed. `PriceClass_100` limits delivery to the cheapest edge locations, which cover the UK. Set up budget alerts before applying.
