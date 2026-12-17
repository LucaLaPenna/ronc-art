variable "github_production_infrastructure_oidc_subject" {
  type        = string
  default     = null
  description = "Verified exact production-infrastructure environment subject; null creates no apply role."

  validation {
    condition = var.github_production_infrastructure_oidc_subject == null ? true : can(regex(
      "^repo:LucaLaPenna(@[0-9]+)?/ronc-art(@[0-9]+)?:environment:production-infrastructure$",
      var.github_production_infrastructure_oidc_subject
    ))
    error_message = "Supply the exact Ronc Art production-infrastructure environment subject."
  }
}

locals {
  apply_enabled  = var.github_oidc_provider_arn != null && var.github_production_infrastructure_oidc_subject != null
  website_bucket = "arn:aws:s3:::ronc-art-production-${var.aws_account_id}"
  managed_roles = [
    "arn:aws:iam::${var.aws_account_id}:role/ronc-art-production-deploy",
    "arn:aws:iam::${var.aws_account_id}:role/ronc-art-contact",
  ]
  contact_log_group = "arn:aws:logs:${var.aws_region}:${var.aws_account_id}:log-group:/aws/lambda/ronc-art-contact"
}

# API Gateway shares this role across the account. Only bootstrap manages it.
resource "aws_iam_service_linked_role" "api_gateway" {
  count            = local.apply_enabled ? 1 : 0
  aws_service_name = "ops.apigateway.amazonaws.com"

  lifecycle {
    prevent_destroy = true
  }
}

# Assumable only from the reviewer-gated production-infrastructure environment,
# which only the release apply job uses. Release and planning jobs cannot reach it.
resource "aws_iam_role" "production_apply" {
  count = local.apply_enabled ? 1 : 0
  name  = "ronc-art-production-apply"

  assume_role_policy = jsonencode({
    Version = "2012-10-17"
    Statement = [{
      Effect    = "Allow"
      Action    = "sts:AssumeRoleWithWebIdentity"
      Principal = { Federated = var.github_oidc_provider_arn }
      Condition = {
        StringEquals = {
          "token.actions.githubusercontent.com:aud" = "sts.amazonaws.com"
          "token.actions.githubusercontent.com:sub" = var.github_production_infrastructure_oidc_subject
        }
      }
    }]
  })

  max_session_duration = 3600

  lifecycle {
    precondition {
      condition     = var.github_oidc_provider_arn == "arn:aws:iam::${var.aws_account_id}:oidc-provider/token.actions.githubusercontent.com"
      error_message = "Use the same-account GitHub OIDC provider."
    }
  }
}

resource "aws_iam_role_policy" "production_apply" {
  count = length(aws_iam_role.production_apply)
  name  = "manage-production-stack-and-state"
  role  = aws_iam_role.production_apply[0].name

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
        Action   = ["s3:GetObject", "s3:PutObject"]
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
        # Bucket-level ARN only: configuration, not website objects (deploy role).
        Effect   = "Allow"
        Action   = ["s3:*"]
        Resource = local.website_bucket
      },
      {
        Effect   = "Allow"
        Action   = ["iam:GetRole", "iam:DeleteRole", "iam:UpdateRole", "iam:UpdateAssumeRolePolicy", "iam:TagRole", "iam:UntagRole", "iam:GetRolePolicy", "iam:PutRolePolicy", "iam:DeleteRolePolicy", "iam:ListRolePolicies", "iam:ListAttachedRolePolicies", "iam:ListInstanceProfilesForRole"]
        Resource = local.managed_roles
      },
      {
        # Managed roles must carry the bootstrap boundary, so inline policies the
        # apply role writes can never exceed website publishing and enquiry sending.
        Effect    = "Allow"
        Action    = ["iam:CreateRole", "iam:PutRolePermissionsBoundary"]
        Resource  = local.managed_roles
        Condition = { StringEquals = { "iam:PermissionsBoundary" = aws_iam_policy.workload_boundary.arn } }
      },
      {
        Effect   = "Deny"
        Action   = ["iam:DeleteRolePermissionsBoundary", "iam:CreatePolicyVersion", "iam:DeletePolicy", "iam:DeletePolicyVersion", "iam:SetDefaultPolicyVersion"]
        Resource = "*"
      },
      {
        Effect    = "Deny"
        Action    = ["iam:PutRolePolicy"]
        Resource  = local.managed_roles
        Condition = { StringNotEquals = { "iam:PermissionsBoundary" = aws_iam_policy.workload_boundary.arn } }
      },
      {
        Effect    = "Allow"
        Action    = ["iam:PassRole"]
        Resource  = "arn:aws:iam::${var.aws_account_id}:role/ronc-art-contact"
        Condition = { StringEquals = { "iam:PassedToService" = "lambda.amazonaws.com" } }
      },
      {
        # Creation and discovery APIs have no project ARN before the resource exists.
        Effect   = "Allow"
        Action   = ["cloudfront:Create*", "cloudfront:Get*", "cloudfront:List*", "cloudfront:Describe*"]
        Resource = "*"
      },
      {
        # Retag only distributions already owned by this project.
        Effect    = "Allow"
        Action    = ["cloudfront:TagResource"]
        Resource  = "arn:aws:cloudfront::${var.aws_account_id}:distribution/*"
        Condition = { StringEquals = { "aws:ResourceTag/Project" = "ronc-art" } }
      },
      {
        # Tag-on-create: the new distribution has no Project tag yet and must
        # receive Project=ronc-art. Distributions owned by others keep their own tag.
        Effect   = "Allow"
        Action   = ["cloudfront:TagResource"]
        Resource = "arn:aws:cloudfront::${var.aws_account_id}:distribution/*"
        Condition = {
          Null         = { "aws:ResourceTag/Project" = "true" }
          StringEquals = { "aws:RequestTag/Project" = "ronc-art" }
        }
      },
      {
        Effect    = "Allow"
        Action    = ["cloudfront:UpdateDistribution", "cloudfront:DeleteDistribution", "cloudfront:UntagResource"]
        Resource  = "arn:aws:cloudfront::${var.aws_account_id}:distribution/*"
        Condition = { StringEquals = { "aws:ResourceTag/Project" = "ronc-art" } }
      },
      {
        Effect   = "Allow"
        Action   = ["cloudfront:UpdateFunction", "cloudfront:DeleteFunction", "cloudfront:PublishFunction", "cloudfront:TestFunction"]
        Resource = "arn:aws:cloudfront::${var.aws_account_id}:function/ronc-art-*"
      },
      {
        # These configuration objects support neither name ARNs nor tag conditions.
        Effect = "Allow"
        Action = ["cloudfront:UpdateOriginAccessControl", "cloudfront:DeleteOriginAccessControl", "cloudfront:UpdateResponseHeadersPolicy", "cloudfront:DeleteResponseHeadersPolicy", "cloudfront:UpdateOriginRequestPolicy", "cloudfront:DeleteOriginRequestPolicy"]
        Resource = [
          "arn:aws:cloudfront::${var.aws_account_id}:origin-access-control/*",
          "arn:aws:cloudfront::${var.aws_account_id}:response-headers-policy/*",
          "arn:aws:cloudfront::${var.aws_account_id}:origin-request-policy/*",
        ]
      },
      {
        Effect   = "Allow"
        Action   = ["lambda:*"]
        Resource = "arn:aws:lambda:${var.aws_region}:${var.aws_account_id}:function:ronc-art-contact"
      },
      {
        Effect   = "Allow"
        Action   = ["dynamodb:CreateTable", "dynamodb:UpdateTable", "dynamodb:DeleteTable", "dynamodb:DescribeTable", "dynamodb:DescribeContinuousBackups", "dynamodb:DescribeTimeToLive", "dynamodb:ListTagsOfResource", "dynamodb:TagResource", "dynamodb:UntagResource"]
        Resource = "arn:aws:dynamodb:${var.aws_region}:${var.aws_account_id}:table/ronc-art-contact-counter"
      },
      {
        Effect   = "Allow"
        Action   = ["s3:GetObject", "s3:GetObjectVersion"]
        Resource = "arn:aws:s3:::ronc-art-artifacts-${var.aws_account_id}/contact/*"
      },
      {
        Effect   = "Allow"
        Action   = ["apigateway:GET"]
        Resource = ["arn:aws:apigateway:${var.aws_region}::/apis", "arn:aws:apigateway:${var.aws_region}::/apis/*", "arn:aws:apigateway:${var.aws_region}::/tags/*"]
      },
      {
        Effect    = "Allow"
        Action    = ["apigateway:POST"]
        Resource  = "arn:aws:apigateway:${var.aws_region}::/apis"
        Condition = { StringEquals = { "aws:RequestTag/Project" = "ronc-art" } }
      },
      {
        # HTTP API child resources inherit the API's tags for authorisation.
        Effect    = "Allow"
        Action    = ["apigateway:POST", "apigateway:PUT", "apigateway:PATCH", "apigateway:DELETE"]
        Resource  = "arn:aws:apigateway:${var.aws_region}::/apis/*"
        Condition = { StringEquals = { "aws:ResourceTag/Project" = "ronc-art" } }
      },
      {
        # CreateStage is apigateway:POST on the stages collection, which has no
        # tags of its own, so it needs the request tag. API Gateway may also
        # check apigateway:TagResource for the inline tags, so allow both.
        Effect    = "Allow"
        Action    = ["apigateway:POST", "apigateway:TagResource"]
        Resource  = "arn:aws:apigateway:${var.aws_region}::/apis/*/stages"
        Condition = { StringEquals = { "aws:RequestTag/Project" = "ronc-art" } }
      },
      {
        # Tags other than Project may change; Project marks what this role may manage.
        Effect    = "Allow"
        Action    = ["apigateway:POST", "apigateway:DELETE"]
        Resource  = "arn:aws:apigateway:${var.aws_region}::/tags/*"
        Condition = { "ForAllValues:StringNotEquals" = { "aws:TagKeys" = ["Project"] } }
      },
      {
        # Creating an HTTP API with tags is also authorised as a tagging call
        # that includes Project. Allow it only when Project is ronc-art.
        Effect    = "Allow"
        Action    = ["apigateway:POST"]
        Resource  = "arn:aws:apigateway:${var.aws_region}::/tags/*"
        Condition = { StringEquals = { "aws:RequestTag/Project" = "ronc-art" } }
      },
      {
        Effect   = "Allow"
        Action   = ["logs:CreateLogGroup", "logs:DeleteLogGroup", "logs:PutRetentionPolicy", "logs:DeleteRetentionPolicy", "logs:TagResource", "logs:UntagResource", "logs:TagLogGroup", "logs:ListTagsForResource", "logs:ListTagsLogGroup", "logs:AssociateKmsKey"]
        Resource = [local.contact_log_group, "${local.contact_log_group}:*"]
      },
      {
        Effect   = "Allow"
        Action   = ["logs:DescribeLogGroups"]
        Resource = "*"
      }
    ]
  })
}

output "production_apply_role_arn" {
  value = length(aws_iam_role.production_apply) > 0 ? aws_iam_role.production_apply[0].arn : null
}
