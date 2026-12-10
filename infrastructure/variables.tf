variable "aws_region" {
  type    = string
  default = "eu-west-2"
}

variable "github_production_oidc_subject" {
  type        = string
  default     = null
  description = "Verified exact GitHub production environment subject, including immutable IDs where enabled."

  validation {
    condition = var.github_production_oidc_subject == null ? true : can(regex(
      "^repo:LucaLaPenna(@[0-9]+)?/ronc-art(@[0-9]+)?:environment:production$",
      var.github_production_oidc_subject
    ))
    error_message = "Subject must identify only LucaLaPenna/ronc-art and the production environment."
  }
}

variable "aws_account_id" {
  type        = string
  description = "Explicitly approved target AWS account."

  validation {
    condition     = can(regex("^[0-9]{12}$", var.aws_account_id))
    error_message = "Provide the approved 12-digit AWS account ID."
  }
}

variable "environment" {
  type = string

  validation {
    condition     = contains(["preview", "production"], var.environment)
    error_message = "Environment must be preview or production."
  }
}
