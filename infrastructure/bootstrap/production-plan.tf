variable "github_oidc_provider_arn" {
  type        = string
  default     = null
  description = "Existing approved GitHub OIDC provider; null creates no planning role."
}

variable "github_production_oidc_subject" {
  type        = string
  default     = null
  description = "Verified exact production environment subject."

  validation {
    condition = var.github_production_oidc_subject == null ? true : can(regex(
      "^repo:LucaLaPenna(@[0-9]+)?/ronc-art(@[0-9]+)?:environment:production$",
      var.github_production_oidc_subject
    ))
    error_message = "Supply the exact Ronc Art production environment subject."
  }
}

resource "aws_iam_role" "production_plan" {
  count = var.github_oidc_provider_arn == null ? 0 : 1
  name  = "ronc-art-production-plan"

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

  lifecycle {
    precondition {
      condition     = var.github_production_oidc_subject != null && var.github_oidc_provider_arn == "arn:aws:iam::${var.aws_account_id}:oidc-provider/token.actions.githubusercontent.com"
      error_message = "Verify the production subject and same-account OIDC provider first."
    }
  }
}

resource "aws_iam_role_policy" "production_plan" {
  count = length(aws_iam_role.production_plan)
  name  = "read-production-and-lock-state"
  role  = aws_iam_role.production_plan[0].name

  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [
      {
        Effect    = "Allow"
        Action    = ["s3:ListBucket"]
        Resource  = aws_s3_bucket.state.arn
        Condition = { StringLike = { "s3:prefix" = ["production/terraform.tfstate", "production/terraform.tfstate.tflock"] } }
      },
      {
        Effect   = "Allow"
        Action   = ["s3:GetObject"]
        Resource = "${aws_s3_bucket.state.arn}/production/terraform.tfstate"
      },
      {
        Effect   = "Allow"
        Action   = ["s3:GetObject", "s3:PutObject", "s3:DeleteObject"]
        Resource = "${aws_s3_bucket.state.arn}/production/terraform.tfstate.tflock"
      },
      {
        Effect   = "Allow"
        Action   = ["kms:Decrypt", "kms:GenerateDataKey"]
        Resource = "arn:aws:kms:${var.aws_region}:${var.aws_account_id}:key/*"
        Condition = { StringEquals = {
          "kms:ViaService"                   = "s3.${var.aws_region}.amazonaws.com"
          "kms:CallerAccount"                = var.aws_account_id
          "kms:EncryptionContext:aws:s3:arn" = aws_s3_bucket.state.arn
        } }
      },
      {
        Effect   = "Allow"
        Action   = ["s3:GetBucket*", "s3:GetEncryptionConfiguration", "s3:GetLifecycleConfiguration", "s3:GetReplicationConfiguration", "s3:GetAccelerateConfiguration", "s3:ListBucket"]
        Resource = ["arn:aws:s3:::ronc-art-production-${var.aws_account_id}"]
      },
      {
        Effect   = "Allow"
        Action   = ["iam:GetRole", "iam:GetRolePolicy", "iam:ListRolePolicies", "iam:ListAttachedRolePolicies"]
        Resource = ["arn:aws:iam::${var.aws_account_id}:role/ronc-art-production-deploy", "arn:aws:iam::${var.aws_account_id}:role/ronc-art-contact"]
      },
      {
        Effect   = "Allow"
        Action   = ["cloudfront:GetDistribution", "cloudfront:ListTagsForResource", "cloudfront:DescribeFunction", "cloudfront:GetFunction", "cloudfront:GetOriginAccessControl", "cloudfront:GetResponseHeadersPolicy", "cloudfront:GetOriginRequestPolicy"]
        Resource = "arn:aws:cloudfront::${var.aws_account_id}:*"
      },
      {
        # Managed cache policy lookup and collection APIs do not have a project ARN.
        Effect   = "Allow"
        Action   = ["cloudfront:ListCachePolicies", "cloudfront:GetCachePolicy", "cloudfront:ListOriginAccessControls", "cloudfront:ListFunctions", "cloudfront:ListResponseHeadersPolicies", "cloudfront:ListOriginRequestPolicies"]
        Resource = "*"
      },
      {
        Effect   = "Allow"
        Action   = ["lambda:GetFunction", "lambda:GetFunctionCodeSigningConfig", "lambda:GetPolicy", "lambda:GetFunctionConcurrency", "lambda:ListVersionsByFunction"]
        Resource = "arn:aws:lambda:${var.aws_region}:${var.aws_account_id}:function:ronc-art-contact"
      },
      {
        Effect   = "Allow"
        Action   = ["apigateway:GET"]
        Resource = "arn:aws:apigateway:${var.aws_region}::/apis/*"
      },
      {
        Effect   = "Allow"
        Action   = ["dynamodb:DescribeTable", "dynamodb:DescribeContinuousBackups", "dynamodb:DescribeTimeToLive", "dynamodb:ListTagsOfResource"]
        Resource = "arn:aws:dynamodb:${var.aws_region}:${var.aws_account_id}:table/ronc-art-contact-counter"
      },
      {
        Effect   = "Allow"
        Action   = ["logs:DescribeLogGroups", "logs:ListTagsForResource"]
        Resource = "*"
      }
    ]
  })
}

output "production_plan_role_arn" {
  value = length(aws_iam_role.production_plan) > 0 ? aws_iam_role.production_plan[0].arn : null
}
