terraform {
  required_version = "~> 1.16.0"

  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "6.64.0"
    }
  }

  backend "s3" {
    # Inherit the state bucket SSE-KMS default rather than request SSE-S3.
    use_lockfile = true
  }
}

provider "aws" {
  region              = var.aws_region
  allowed_account_ids = [var.aws_account_id]

  default_tags {
    tags = {
      Project     = "ronc-art"
      Environment = var.environment
      ManagedBy   = "terraform"
    }
  }
}
