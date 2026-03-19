terraform {
  required_providers {
    google = {
      source  = "hashicorp/google"
      version = "~> 4.0"
    }
  }
}

provider "google" {
  project = var.project_id
  region  = var.region
}

variable "project_id" {
  description = "The ID of the Google Cloud project"
  type        = string
  default     = "monitron-alpha-dev"
}

variable "region" {
  description = "The region for resources"
  type        = string
  default     = "us-central1"
}

# Ensure required APIs are enabled
resource "google_project_service" "firestore" {
  project = var.project_id
  service = "firestore.googleapis.com"
  disable_on_destroy = false
}

resource "google_project_service" "cloudfunctions" {
  project = var.project_id
  service = "cloudfunctions.googleapis.com"
  disable_on_destroy = false
}

# Create Firestore Database (Native Mode)
resource "google_firestore_database" "database" {
  project     = var.project_id
  name        = "(default)"
  location_id = "nam5" # Multi-region US
  type        = "FIRESTORE_NATIVE"

  depends_on = [google_project_service.firestore]
}

# Define the archive containing the Cloud Function code (Placeholder logic)
# In reality, this zip needs to be generated during CI and uploaded to a bucket
# resource "google_storage_bucket_object" "function_zip" { ... }

# Define the Cloud Function (Gen 2 / Cloud Run based preferred, but using Gen 1 syntax for simplicity of the MVP spec)
resource "google_cloudfunctions_function" "process_telemetry" {
  name        = "processTelemetry"
  description = "Processes raw telemetry data"
  runtime     = "nodejs18"
  region      = var.region

  available_memory_mb   = 256
  # source_archive_bucket = google_storage_bucket.bucket.name
  # source_archive_object = google_storage_bucket_object.function_zip.name

  # Note: The trigger logic in Terraform for Firestore is complex.
  # Usually, developers rely on the Firebase CLI `firebase deploy` for the function
  # and use Terraform solely for the underlying infrastructure (Buckets, IAM, DB instance).

  # For the prompt's sake, we establish the infrastructure baseline here.
}

# -------------------------------------------------------------
# Follow-Up 2: SRE Alerts and Monitoring
# -------------------------------------------------------------

resource "google_project_service" "monitoring" {
  project = var.project_id
  service = "monitoring.googleapis.com"
  disable_on_destroy = false
}

resource "google_monitoring_notification_channel" "pagerduty" {
  display_name = "PagerDuty Notification Channel"
  type         = "pagerduty"
  labels = {
    service_key = "dummy_pagerduty_routing_key" # Replace with actual key
  }
}

resource "google_monitoring_alert_policy" "high_latency" {
  display_name = "Monitron High Latency Alert"
  combiner     = "OR"
  conditions {
    display_name = "Execution time > 500ms"
    condition_threshold {
      # Use the Cloud Function execution times metric
      filter          = "metric.type=\"cloudfunctions.googleapis.com/function/execution_times\" AND resource.type=\"cloud_function\" AND resource.label.function_name=\"processTelemetry\""
      duration        = "300s" # 5 minutes
      comparison      = "COMPARISON_GT"
      threshold_value = 500 # 500ms
      trigger {
        count = 1
      }
      aggregations {
        alignment_period   = "60s"
        per_series_aligner = "ALIGN_PERCENTILE_99" # Aligns data over the period
      }
    }
  }

  notification_channels = [
    google_monitoring_notification_channel.pagerduty.name,
  ]
}

# -------------------------------------------------------------
# Follow-Up 3: Scalability (Pub/Sub)
# -------------------------------------------------------------

resource "google_project_service" "pubsub" {
  project = var.project_id
  service = "pubsub.googleapis.com"
  disable_on_destroy = false
}

resource "google_pubsub_topic" "monitron_events" {
  name = "monitron-events"
  project = var.project_id
  depends_on = [google_project_service.pubsub]
}

# The Cloud Function subscriber logic is handled by the Firebase deployment mechanism,
# but the topic infrastructure itself is managed via Terraform.
