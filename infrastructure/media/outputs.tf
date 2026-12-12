output "media_bucket_name" {
  description = "Private bucket to upload project media into."
  value       = aws_s3_bucket.media.id
}

output "media_base_url" {
  description = "Set PUBLIC_MEDIA_BASE_URL to this value when building the site."
  value       = "https://${aws_cloudfront_distribution.media.domain_name}"
}

output "media_distribution_id" {
  description = "CloudFront distribution to invalidate if a published file must change."
  value       = aws_cloudfront_distribution.media.id
}
