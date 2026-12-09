variable "production_enabled" {
  type        = bool
  default     = false
  description = "Enable public distribution only after explicit launch approval."
}

variable "production_certificate_arn" {
  type        = string
  default     = null
  description = "Approved ACM certificate in us-east-1; null uses the CloudFront hostname."
}

locals {
  is_production = var.environment == "production"
}

resource "aws_cloudfront_origin_access_control" "production" {
  count                             = local.is_production ? 1 : 0
  name                              = "ronc-art-production"
  origin_access_control_origin_type = "s3"
  signing_behavior                  = "always"
  signing_protocol                  = "sigv4"
}

resource "aws_cloudfront_function" "production" {
  count   = local.is_production ? 1 : 0
  name    = "ronc-art-production-routing"
  runtime = "cloudfront-js-2.0"
  publish = true
  code    = file("${path.module}/edge/production-routing.js.tftpl")
}

data "aws_cloudfront_cache_policy" "production" {
  count = local.is_production ? 1 : 0
  name  = "Managed-CachingOptimized"
}

data "aws_cloudfront_cache_policy" "contact" {
  count = local.contact_enabled ? 1 : 0
  name  = "Managed-CachingDisabled"
}

resource "aws_cloudfront_origin_request_policy" "contact" {
  count = local.contact_enabled ? 1 : 0
  name  = "ronc-art-contact-origin"

  cookies_config {
    cookie_behavior = "none"
  }

  headers_config {
    header_behavior = "whitelist"
    headers {
      items = ["Origin", "Content-Type"]
    }
  }

  query_strings_config {
    query_string_behavior = "none"
  }
}

resource "aws_cloudfront_response_headers_policy" "production" {
  count = local.is_production ? 1 : 0
  name  = "ronc-art-production-headers"

  security_headers_config {
    content_type_options {
      override = true
    }
    frame_options {
      frame_option = "DENY"
      override     = true
    }
    referrer_policy {
      referrer_policy = "strict-origin-when-cross-origin"
      override        = true
    }
    strict_transport_security {
      access_control_max_age_sec = 31536000
      include_subdomains         = false
      preload                    = false
      override                   = true
    }
    content_security_policy {
      content_security_policy = "default-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'"
      override                = true
    }
  }
}

resource "aws_cloudfront_distribution" "production" {
  count               = local.is_production ? 1 : 0
  enabled             = var.production_enabled
  comment             = "Ronc Art production"
  default_root_object = "index.html"
  price_class         = "PriceClass_100"
  is_ipv6_enabled     = true
  aliases             = var.production_certificate_arn == null ? [] : ["ronc-art.co.uk"]

  origin {
    domain_name              = aws_s3_bucket.website.bucket_regional_domain_name
    origin_id                = "production-s3"
    origin_access_control_id = aws_cloudfront_origin_access_control.production[0].id

    s3_origin_config {
      origin_access_identity = ""
    }
  }

  dynamic "origin" {
    for_each = aws_apigatewayv2_api.contact

    content {
      domain_name = trimprefix(origin.value.api_endpoint, "https://")
      origin_id   = "contact-api"

      custom_origin_config {
        http_port              = 80
        https_port             = 443
        origin_protocol_policy = "https-only"
        origin_ssl_protocols   = ["TLSv1.2"]
      }
    }
  }

  default_cache_behavior {
    target_origin_id           = "production-s3"
    viewer_protocol_policy     = "redirect-to-https"
    allowed_methods            = ["GET", "HEAD"]
    cached_methods             = ["GET", "HEAD"]
    compress                   = true
    cache_policy_id            = data.aws_cloudfront_cache_policy.production[0].id
    response_headers_policy_id = aws_cloudfront_response_headers_policy.production[0].id

    function_association {
      event_type   = "viewer-request"
      function_arn = aws_cloudfront_function.production[0].arn
    }
  }

  dynamic "ordered_cache_behavior" {
    for_each = aws_apigatewayv2_api.contact

    content {
      path_pattern               = "/api/enquiries"
      target_origin_id           = "contact-api"
      viewer_protocol_policy     = "https-only"
      allowed_methods            = ["GET", "HEAD", "OPTIONS", "PUT", "POST", "PATCH", "DELETE"]
      cached_methods             = ["GET", "HEAD"]
      cache_policy_id            = data.aws_cloudfront_cache_policy.contact[0].id
      origin_request_policy_id   = aws_cloudfront_origin_request_policy.contact[0].id
      response_headers_policy_id = aws_cloudfront_response_headers_policy.production[0].id
    }
  }

  restrictions {
    geo_restriction {
      restriction_type = "none"
    }
  }

  viewer_certificate {
    cloudfront_default_certificate = var.production_certificate_arn == null
    acm_certificate_arn            = var.production_certificate_arn
    ssl_support_method             = var.production_certificate_arn == null ? null : "sni-only"
    minimum_protocol_version       = var.production_certificate_arn == null ? null : "TLSv1.2_2021"
  }
}

output "production_distribution_id" {
  value = local.is_production ? aws_cloudfront_distribution.production[0].id : null
}

output "production_cloudfront_hostname" {
  value = local.is_production ? aws_cloudfront_distribution.production[0].domain_name : null
}
