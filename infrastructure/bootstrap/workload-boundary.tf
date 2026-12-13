# Permissions boundary for roles the release apply role manages. It is owned by
# bootstrap (private operator apply only), so the release pipeline cannot widen it.
resource "aws_iam_policy" "workload_boundary" {
  name        = "ronc-art-workload-boundary"
  description = "Maximum permissions for Ronc Art website deploy and contact roles."

  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [
      {
        Effect   = "Allow"
        Action   = ["s3:ListBucket", "s3:GetBucketLocation"]
        Resource = "arn:aws:s3:::ronc-art-production-${var.aws_account_id}"
      },
      {
        Effect   = "Allow"
        Action   = ["s3:PutObject", "s3:DeleteObject", "s3:AbortMultipartUpload"]
        Resource = "arn:aws:s3:::ronc-art-production-${var.aws_account_id}/*"
      },
      {
        Effect    = "Allow"
        Action    = ["cloudfront:CreateInvalidation", "cloudfront:GetInvalidation"]
        Resource  = "arn:aws:cloudfront::${var.aws_account_id}:distribution/*"
        Condition = { StringEquals = { "aws:ResourceTag/Project" = "ronc-art" } }
      },
      {
        Effect   = "Allow"
        Action   = ["logs:CreateLogStream", "logs:PutLogEvents"]
        Resource = "arn:aws:logs:${var.aws_region}:${var.aws_account_id}:log-group:/aws/lambda/ronc-art-contact:*"
      },
      {
        Effect   = "Allow"
        Action   = ["dynamodb:UpdateItem"]
        Resource = "arn:aws:dynamodb:${var.aws_region}:${var.aws_account_id}:table/ronc-art-contact-counter"
      },
      {
        Effect   = "Allow"
        Action   = ["ses:SendEmail"]
        Resource = "arn:aws:ses:${var.aws_region}:${var.aws_account_id}:identity/*"
      }
    ]
  })
}

output "workload_boundary_arn" {
  value = aws_iam_policy.workload_boundary.arn
}
