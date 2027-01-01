terraform {
  required_version = ">= 1.6"
}

variable "service_name" {
  type    = string
  default = "bordermath-platform"
}

variable "min_instances" {
  type    = number
  default = 1
}

variable "max_instances" {
  type    = number
  default = 50
}

output "stack_topology" {
  value = {
    frontend   = "React 19 + TypeScript (BorderMath)"
    middleware = "Go 1.23 Gateway + Lua Edge Rate Limit (BorderMath-middleware)"
    backend    = "Rust Axum Compliance Engine + Python FastAPI Data Service (BorderMath-backend)"
    database   = "PostgreSQL 17 + Redis 7"
    scaling    = "${var.min_instances}-${var.max_instances}"
  }
}
