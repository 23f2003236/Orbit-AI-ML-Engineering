# Optional disposable private staging store. Review the plan and costs first.
terraform {
  required_version = ">= 1.6.0"
  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 5.0"
    }
  }
}
variable "region" {
  type = string
}
provider "aws" {
  region = var.region
}
resource "aws_s3_bucket" "releases" {
  bucket_prefix = "orbit-staging-"
  force_destroy = false
  tags = { Purpose = "orbit-synthetic-release-lab" }
}
resource "aws_s3_bucket_public_access_block" "private" {
  bucket = aws_s3_bucket.releases.id
  block_public_acls = true
  block_public_policy = true
  ignore_public_acls = true
  restrict_public_buckets = true
}
resource "aws_s3_object" "manifest" {
  bucket = aws_s3_bucket.releases.id
  key    = "releases/control.json"
  content = jsonencode({
    model = "excerpt"
    corpus = filesha256("../../documents/sources.jsonl")
    suite = filesha256("../../documents/review.jsonl")
  })
  depends_on = [aws_s3_bucket_public_access_block.private]
}
output "manifest_bucket" {
  value = aws_s3_bucket.releases.id
}