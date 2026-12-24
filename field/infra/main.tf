terraform {
  required_version = ">= 1.6.0"
}
variable "rps" {
  type = number
  default = 48
  validation {
    condition = var.rps >= 0
    error_message = "Traffic cannot be negative."
  }
}
variable "per_worker" {
  type = number
  default = 10
  validation {
    condition = var.per_worker > 0
    error_message = "Worker throughput must be positive."
  }
}
output "replicas_at_70_percent" {
  value = max(1, ceil(var.rps / (var.per_worker * 0.7)))
}