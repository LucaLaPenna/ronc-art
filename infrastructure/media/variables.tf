variable "aws_account_id" {
  type        = string
  description = "Approved AWS account for persistent project media."

  validation {
    condition     = can(regex("^[0-9]{12}$", var.aws_account_id))
    error_message = "Provide the approved 12-digit AWS account ID."
  }
}

variable "aws_region" {
  type    = string
  default = "eu-west-2"
}

variable "noncurrent_version_retention_days" {
  type        = number
  default     = 90
  description = "Days to keep overwritten or deleted media versions for recovery."
}

variable "bucket_name" {
  type        = string
  default     = "ronc-art-media"
  description = "Globally unique name of the persistent media bucket. The GitHub deploy role is scoped to the default."
}
