variable "aws_region" {
  description = "AWS region for persistent media storage."
  type        = string
  default     = "eu-west-2"
}

variable "bucket_name" {
  description = "Globally unique name for the permanent media bucket."
  type        = string
}

variable "aws_account_id" {
  description = "Approved AWS account ID for media infrastructure."
  type        = string
  validation {
    condition     = can(regex("^[0-9]{12}$", var.aws_account_id))
    error_message = "Provide a valid 12 digit AWS account ID."
  }
}
