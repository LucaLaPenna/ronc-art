resource "aws_iam_role" "production_deploy" {
  count = local.is_production && var.github_oidc_provider_arn != null ? 1 : 0
  name  = "ronc-art-production-deploy"

  assume_role_policy = jsonencode({
    Version = "2012-10-17"
    Statement = [{
      Effect    = "Allow"
      Action    = "sts:AssumeRoleWithWebIdentity"
      Principal = { Federated = var.github_oidc_provider_arn }
      Condition = {
        StringEquals = {
          "token.actions.githubusercontent.com:aud" = "sts.amazonaws.com"
          "token.actions.githubusercontent.com:sub" = var.github_production_oidc_subject
        }
      }
    }]
  })

  max_session_duration = 3600
  permissions_boundary = "arn:aws:iam::${var.aws_account_id}:policy/ronc-art-workload-boundary"

  lifecycle {
    precondition {
      condition     = var.github_production_oidc_subject != null
      error_message = "Verify and supply the exact production OIDC subject before creating the role."
    }
  }
}

resource "aws_iam_role_policy" "production_deploy" {
  count = length(aws_iam_role.production_deploy)
  name  = "publish-production-only"
  role  = aws_iam_role.production_deploy[0].name

  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [
      {
        Effect   = "Allow"
        Action   = ["s3:ListBucket", "s3:GetBucketLocation"]
        Resource = aws_s3_bucket.website.arn
      },
      {
        Effect   = "Allow"
        Action   = ["s3:PutObject", "s3:DeleteObject", "s3:AbortMultipartUpload"]
        Resource = "${aws_s3_bucket.website.arn}/*"
      },
      {
        Effect   = "Allow"
        Action   = ["cloudfront:CreateInvalidation", "cloudfront:GetInvalidation"]
        Resource = aws_cloudfront_distribution.production[0].arn
      }
    ]
  })
}

output "production_deploy_role_arn" {
  value = length(aws_iam_role.production_deploy) > 0 ? aws_iam_role.production_deploy[0].arn : null
}
