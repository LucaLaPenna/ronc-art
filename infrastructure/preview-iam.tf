variable "github_oidc_provider_arn" {
  type        = string
  default     = null
  description = "Existing, approved GitHub OIDC provider in the target account."

  validation {
    condition = var.github_oidc_provider_arn == null ? true : can(regex(
      "^arn:aws:iam::[0-9]{12}:oidc-provider/token.actions.githubusercontent.com$",
      var.github_oidc_provider_arn
    ))
    error_message = "Provide the approved GitHub OIDC provider ARN."
  }
}

resource "aws_iam_role" "preview_deploy" {
  count = local.is_preview && var.github_oidc_provider_arn != null ? 1 : 0
  name  = "ronc-art-preview-deploy"

  assume_role_policy = jsonencode({
    Version = "2012-10-17"
    Statement = [{
      Effect    = "Allow"
      Action    = "sts:AssumeRoleWithWebIdentity"
      Principal = { Federated = var.github_oidc_provider_arn }
      Condition = {
        StringEquals = {
          "token.actions.githubusercontent.com:aud" = "sts.amazonaws.com"
          "token.actions.githubusercontent.com:sub" = "repo:LucaLaPenna/ronc-art:environment:preview"
        }
      }
    }]
  })

  max_session_duration = 3600
}

resource "aws_iam_role_policy" "preview_deploy" {
  count = length(aws_iam_role.preview_deploy)
  name  = "publish-preview-only"
  role  = aws_iam_role.preview_deploy[0].name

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
      }
    ]
  })
}

output "preview_deploy_role_arn" {
  value = length(aws_iam_role.preview_deploy) > 0 ? aws_iam_role.preview_deploy[0].arn : null
}
