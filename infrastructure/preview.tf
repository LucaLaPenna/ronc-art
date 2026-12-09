locals {
  is_preview = var.environment == "preview"
}

resource "aws_cloudfront_origin_access_control" "preview" {
  count                             = local.is_preview ? 1 : 0
  name                              = "ronc-art-preview"
  origin_access_control_origin_type = "s3"
  signing_behavior                  = "always"
  signing_protocol                  = "sigv4"
}

resource "aws_cloudfront_key_value_store" "preview" {
  count   = local.is_preview ? 1 : 0
  name    = "ronc-art-preview-auth"
  comment = "Preview access hash; value managed separately from Terraform."
}

resource "aws_cloudfront_function" "preview" {
  count                        = local.is_preview ? 1 : 0
  name                         = "ronc-art-preview-auth"
  runtime                      = "cloudfront-js-2.0"
  publish                      = true
  code                         = file("${path.module}/edge/preview-auth.js.tftpl")
  key_value_store_associations = [aws_cloudfront_key_value_store.preview[0].arn]
}

data "aws_cloudfront_cache_policy" "preview" {
  count = local.is_preview ? 1 : 0
  name  = "Managed-CachingDisabled"
}

resource "aws_cloudfront_response_headers_policy" "preview" {
  count = local.is_preview ? 1 : 0
  name  = "ronc-art-preview-headers"

  security_headers_config {
    content_type_options {
      override = true
    }
    frame_options {
      frame_option = "DENY"
      override     = true
    }
    referrer_policy {
      referrer_policy = "no-referrer"
      override        = true
    }
    strict_transport_security {
      access_control_max_age_sec = 31536000
      include_subdomains         = false
      preload                    = false
      override                   = true
    }
    content_security_policy {
      content_security_policy = "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'none'"
      override                = true
    }
  }

  custom_headers_config {
    items {
      header   = "Cache-Control"
      value    = "private, no-store"
      override = true
    }
    items {
      header   = "X-Robots-Tag"
      value    = "noindex, nofollow, noarchive"
      override = true
    }
  }
}

resource "aws_cloudfront_distribution" "preview" {
  count               = local.is_preview ? 1 : 0
  enabled             = true
  comment             = "Restricted Ronc Art review environment"
  default_root_object = "index.html"
  price_class         = "PriceClass_100"
  is_ipv6_enabled     = true

  origin {
    domain_name              = aws_s3_bucket.website.bucket_regional_domain_name
    origin_id                = "preview-s3"
    origin_access_control_id = aws_cloudfront_origin_access_control.preview[0].id

    s3_origin_config {
      origin_access_identity = ""
    }
  }

  default_cache_behavior {
    target_origin_id           = "preview-s3"
    viewer_protocol_policy     = "https-only"
    allowed_methods            = ["GET", "HEAD"]
    cached_methods             = ["GET", "HEAD"]
    compress                   = true
    cache_policy_id            = data.aws_cloudfront_cache_policy.preview[0].id
    response_headers_policy_id = aws_cloudfront_response_headers_policy.preview[0].id

    function_association {
      event_type   = "viewer-request"
      function_arn = aws_cloudfront_function.preview[0].arn
    }
  }

  restrictions {
    geo_restriction {
      restriction_type = "none"
    }
  }

  viewer_certificate {
    cloudfront_default_certificate = true
  }
}

output "preview_url" {
  value = local.is_preview ? "https://${aws_cloudfront_distribution.preview[0].domain_name}" : null
}

output "preview_key_value_store_arn" {
  value = local.is_preview ? aws_cloudfront_key_value_store.preview[0].arn : null
}
