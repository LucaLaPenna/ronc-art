variable "aws_region" {
  description = "AWS region for persistent media storage."
  type        = string
  default     = "eu-west-2"
}

variable "bucket_name" {
  description = "Globally unique name for the permanent media bucket."
  type        = string
}
