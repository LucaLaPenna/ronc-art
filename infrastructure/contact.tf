variable "contact" {
  description = "Approved contact release configuration. Null keeps the backend absent."
  type = object({
    artifact_bucket  = string
    artifact_key     = string
    artifact_version = string
    sender_email     = string
    recipient_email  = string
    website_origin   = string
  })
  default = null
}

locals {
  contact_enabled = var.environment == "production" && var.contact != null
}

resource "aws_cloudwatch_log_group" "contact" {
  count             = local.contact_enabled ? 1 : 0
  name              = "/aws/lambda/ronc-art-contact"
  retention_in_days = 14
}

# Holds one item: the last enquiry number, used for "Enquiry #N" subjects.
# No enquiry contents or personal data are stored.
resource "aws_dynamodb_table" "contact_counter" {
  count                       = local.contact_enabled ? 1 : 0
  name                        = "ronc-art-contact-counter"
  billing_mode                = "PAY_PER_REQUEST"
  hash_key                    = "id"
  deletion_protection_enabled = true

  attribute {
    name = "id"
    type = "S"
  }
}

resource "aws_iam_role" "contact" {
  count = local.contact_enabled ? 1 : 0
  name  = "ronc-art-contact"

  # Created by bootstrap; the release apply role can only manage bounded roles.
  permissions_boundary = "arn:aws:iam::${var.aws_account_id}:policy/ronc-art-workload-boundary"

  assume_role_policy = jsonencode({
    Version = "2012-10-17"
    Statement = [{
      Effect    = "Allow"
      Action    = "sts:AssumeRole"
      Principal = { Service = "lambda.amazonaws.com" }
    }]
  })
}

resource "aws_iam_role_policy" "contact" {
  count = local.contact_enabled ? 1 : 0
  name  = "send-approved-enquiries"
  role  = aws_iam_role.contact[0].name

  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [
      {
        Effect   = "Allow"
        Action   = ["logs:CreateLogStream", "logs:PutLogEvents"]
        Resource = "${aws_cloudwatch_log_group.contact[0].arn}:*"
      },
      {
        Effect   = "Allow"
        Action   = "dynamodb:UpdateItem"
        Resource = aws_dynamodb_table.contact_counter[0].arn
      },
      {
        Effect   = "Allow"
        Action   = "ses:SendEmail"
        Resource = "arn:aws:ses:${var.aws_region}:${var.aws_account_id}:identity/${var.contact.sender_email}"
        Condition = {
          StringEquals = { "ses:FromAddress" = var.contact.sender_email }
          "ForAllValues:StringEquals" = {
            "ses:Recipients" = [var.contact.recipient_email]
          }
          Null = { "ses:Recipients" = "false" }
        }
      }
    ]
  })
}

resource "aws_lambda_function" "contact" {
  count                          = local.contact_enabled ? 1 : 0
  function_name                  = "ronc-art-contact"
  role                           = aws_iam_role.contact[0].arn
  runtime                        = "nodejs22.x"
  handler                        = "backend/index.handler"
  s3_bucket                      = var.contact.artifact_bucket
  s3_key                         = var.contact.artifact_key
  s3_object_version              = var.contact.artifact_version
  timeout                        = 10
  memory_size                    = 128
  reserved_concurrent_executions = 2

  environment {
    variables = {
      ENQUIRIES_ENABLED = "true"
      WEBSITE_ORIGIN    = var.contact.website_origin
      SENDER_EMAIL      = var.contact.sender_email
      RECIPIENT_EMAIL   = var.contact.recipient_email
      COUNTER_TABLE     = aws_dynamodb_table.contact_counter[0].name
    }
  }

  depends_on = [aws_iam_role_policy.contact]
}

resource "aws_apigatewayv2_api" "contact" {
  count         = local.contact_enabled ? 1 : 0
  name          = "ronc-art-contact"
  protocol_type = "HTTP"
}

resource "aws_apigatewayv2_integration" "contact" {
  count                  = local.contact_enabled ? 1 : 0
  api_id                 = aws_apigatewayv2_api.contact[0].id
  integration_type       = "AWS_PROXY"
  integration_uri        = aws_lambda_function.contact[0].invoke_arn
  payload_format_version = "2.0"
}

resource "aws_apigatewayv2_route" "contact" {
  count     = local.contact_enabled ? 1 : 0
  api_id    = aws_apigatewayv2_api.contact[0].id
  route_key = "POST /api/enquiries"
  target    = "integrations/${aws_apigatewayv2_integration.contact[0].id}"
}

resource "aws_apigatewayv2_stage" "contact" {
  count       = local.contact_enabled ? 1 : 0
  api_id      = aws_apigatewayv2_api.contact[0].id
  name        = "$default"
  auto_deploy = true

  default_route_settings {
    throttling_burst_limit = 2
    throttling_rate_limit  = 1
  }
}

resource "aws_lambda_permission" "contact" {
  count          = local.contact_enabled ? 1 : 0
  statement_id   = "AllowContactRoute"
  action         = "lambda:InvokeFunction"
  function_name  = aws_lambda_function.contact[0].function_name
  principal      = "apigateway.amazonaws.com"
  source_account = var.aws_account_id
  source_arn     = "${aws_apigatewayv2_api.contact[0].execution_arn}/*/POST/api/enquiries"
}

output "contact_api_endpoint" {
  value = local.contact_enabled ? aws_apigatewayv2_api.contact[0].api_endpoint : null
}
