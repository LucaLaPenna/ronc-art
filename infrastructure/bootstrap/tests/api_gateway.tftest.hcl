mock_provider "aws" {
  override_during = plan
  mock_data "aws_iam_policy_document" {
    defaults = { json = "{}" }
  }
  mock_resource "aws_s3_bucket" {
    defaults = { arn = "arn:aws:s3:::ronc-art-state" }
  }
  mock_resource "aws_iam_policy" {
    defaults = { arn = "arn:aws:iam::123456789012:policy/ronc-art-workload-boundary" }
  }
}

variables {
  aws_account_id = "123456789012"
}

run "state_only" {
  command = plan
  assert {
    condition     = length(aws_iam_service_linked_role.api_gateway) == 0
    error_message = "State bootstrap must not provision API Gateway roles."
  }
}

run "production" {
  command = plan
  variables {
    github_production_oidc_subject                = "repo:LucaLaPenna/ronc-art:environment:production"
    github_oidc_provider_arn                      = "arn:aws:iam::123456789012:oidc-provider/token.actions.githubusercontent.com"
    github_production_infrastructure_oidc_subject = "repo:LucaLaPenna/ronc-art:environment:production-infrastructure"
  }
  assert {
    condition     = aws_iam_service_linked_role.api_gateway[0].aws_service_name == "ops.apigateway.amazonaws.com"
    error_message = "Bootstrap must manage the API Gateway service linked role."
  }
  assert {
    condition = [for s in jsondecode(aws_iam_role_policy.production_apply[0].policy).Statement : s
      if contains(s.Action, "apigateway:TagResource")] == [{
        Effect    = "Allow"
        Action    = ["apigateway:POST", "apigateway:TagResource"]
        Resource  = "arn:aws:apigateway:eu-west-2::/apis/*/stages"
        Condition = { StringEquals = { "aws:RequestTag/Project" = "ronc-art" } }
    }]
    error_message = "Only project tagged stage requests may use the new grant."
  }
  assert {
    condition     = !strcontains(aws_iam_role_policy.production_apply[0].policy, "iam:CreateServiceLinkedRole")
    error_message = "Service linked role creation belongs to bootstrap."
  }
}
