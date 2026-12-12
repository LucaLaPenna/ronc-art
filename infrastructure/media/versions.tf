terraform {
  required_version = "~> 1.16.0"

  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "6.64.0"
    }
  }

  # Separate state key (media/terraform.tfstate) so destroying a website
  # environment never touches project media.
  backend "s3" {
    use_lockfile = true
  }
}

provider "aws" {
  region              = var.aws_region
  allowed_account_ids = [var.aws_account_id]

  default_tags {
    tags = {
      Project   = "ronc-art"
      ManagedBy = "terraform"
      Purpose   = "project-media"
    }
  }
}
