CREATE TABLE IF NOT EXISTS users (
  id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  phone_number VARCHAR(15) NOT NULL,
  account_status ENUM('active', 'suspended', 'closed') NOT NULL DEFAULT 'active',
  verification_status ENUM('unverified', 'pending', 'verified', 'rejected') NOT NULL DEFAULT 'unverified',
  created_at_utc DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  updated_at_utc DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  PRIMARY KEY (id),
  UNIQUE KEY uq_users_phone_number (phone_number),
  KEY ix_users_status_created (account_status, created_at_utc)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS user_profiles (
  user_id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  full_name VARCHAR(80) NULL,
  profile_image_key VARCHAR(255) NULL,
  village_name VARCHAR(120) NULL,
  district_name VARCHAR(120) NULL,
  state_name VARCHAR(120) NOT NULL DEFAULT 'Punjab',
  preferred_language CHAR(2) NOT NULL DEFAULT 'pa',
  updated_at_utc DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  PRIMARY KEY (user_id),
  CONSTRAINT fk_user_profiles_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
  CONSTRAINT ck_user_profiles_language CHECK (preferred_language IN ('pa', 'hi', 'en'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS villages (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  name VARCHAR(120) NOT NULL,
  district_name VARCHAR(120) NOT NULL,
  state_name VARCHAR(120) NOT NULL DEFAULT 'Punjab',
  postal_code VARCHAR(12) NULL,
  latitude DECIMAL(10, 7) NULL,
  longitude DECIMAL(10, 7) NULL,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at_utc DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (id),
  UNIQUE KEY uq_villages_name_district_state (name, district_name, state_name),
  KEY ix_villages_search (state_name, district_name, name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS user_village_roles (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  user_id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  village_id BIGINT UNSIGNED NOT NULL,
  can_rent BOOLEAN NOT NULL DEFAULT TRUE,
  can_own BOOLEAN NOT NULL DEFAULT TRUE,
  is_primary BOOLEAN NOT NULL DEFAULT FALSE,
  status ENUM('active', 'inactive') NOT NULL DEFAULT 'active',
  created_at_utc DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (id),
  UNIQUE KEY uq_user_village (user_id, village_id),
  CONSTRAINT fk_user_village_roles_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
  CONSTRAINT fk_user_village_roles_village FOREIGN KEY (village_id) REFERENCES villages (id),
  KEY ix_user_village_roles_village (village_id, status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS equipment_categories (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  parent_id BIGINT UNSIGNED NULL,
  code VARCHAR(48) NOT NULL,
  name VARCHAR(100) NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  sort_order SMALLINT UNSIGNED NOT NULL DEFAULT 0,
  PRIMARY KEY (id),
  UNIQUE KEY uq_equipment_categories_code (code),
  CONSTRAINT fk_equipment_categories_parent FOREIGN KEY (parent_id) REFERENCES equipment_categories (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

INSERT INTO equipment_categories (code, name, sort_order)
VALUES ('tractor', 'Tractor', 10)
ON DUPLICATE KEY UPDATE name = VALUES(name);

CREATE TABLE IF NOT EXISTS equipment_listings (
  id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  owner_user_id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  category_id BIGINT UNSIGNED NULL,
  equipment_type_label VARCHAR(100) NOT NULL,
  village_id BIGINT UNSIGNED NULL,
  village_name VARCHAR(120) NOT NULL,
  title VARCHAR(120) NOT NULL,
  description TEXT NULL,
  availability_note VARCHAR(255) NULL,
  status ENUM('draft', 'pending_review', 'verified', 'rejected', 'changes_requested', 'deactivated') NOT NULL DEFAULT 'draft',
  submitted_at_utc DATETIME(3) NULL,
  reviewed_by_user_id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NULL,
  reviewed_at_utc DATETIME(3) NULL,
  review_reason VARCHAR(1000) NULL,
  created_at_utc DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  updated_at_utc DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  PRIMARY KEY (id),
  CONSTRAINT fk_equipment_listings_owner FOREIGN KEY (owner_user_id) REFERENCES users (id),
  CONSTRAINT fk_equipment_listings_category FOREIGN KEY (category_id) REFERENCES equipment_categories (id),
  CONSTRAINT fk_equipment_listings_village FOREIGN KEY (village_id) REFERENCES villages (id),
  CONSTRAINT fk_equipment_listings_reviewer FOREIGN KEY (reviewed_by_user_id) REFERENCES users (id),
  KEY ix_equipment_owner_status_updated (owner_user_id, status, updated_at_utc),
  KEY ix_equipment_public_search (status, village_name, category_id),
  KEY ix_equipment_submitted_at (status, submitted_at_utc)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS listing_reviews (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  equipment_id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  reviewer_user_id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  decision ENUM('verified', 'rejected', 'changes_requested') NOT NULL,
  reason VARCHAR(1000) NULL,
  reviewed_at_utc DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (id),
  CONSTRAINT fk_listing_reviews_equipment FOREIGN KEY (equipment_id) REFERENCES equipment_listings (id),
  CONSTRAINT fk_listing_reviews_reviewer FOREIGN KEY (reviewer_user_id) REFERENCES users (id),
  KEY ix_listing_reviews_equipment_reviewed (equipment_id, reviewed_at_utc)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS tractor_details (
  equipment_id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  make VARCHAR(100) NULL,
  model VARCHAR(100) NULL,
  model_year SMALLINT UNSIGNED NULL,
  horsepower DECIMAL(6, 2) NULL,
  registration_reference VARCHAR(100) NULL,
  PRIMARY KEY (equipment_id),
  CONSTRAINT fk_tractor_details_equipment FOREIGN KEY (equipment_id) REFERENCES equipment_listings (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS equipment_rates (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  equipment_id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  hourly_rate DECIMAL(10, 2) NOT NULL,
  minimum_hours DECIMAL(5, 2) NOT NULL DEFAULT 1,
  currency_code CHAR(3) NOT NULL DEFAULT 'INR',
  effective_from_utc DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  effective_to_utc DATETIME(3) NULL,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  PRIMARY KEY (id),
  CONSTRAINT fk_equipment_rates_equipment FOREIGN KEY (equipment_id) REFERENCES equipment_listings (id) ON DELETE CASCADE,
  CONSTRAINT ck_equipment_rates_amount CHECK (hourly_rate > 0 AND minimum_hours > 0),
  KEY ix_equipment_rates_current (equipment_id, is_active, effective_from_utc)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS equipment_capabilities (
  equipment_id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  with_driver_available BOOLEAN NOT NULL DEFAULT FALSE,
  self_drive_available BOOLEAN NOT NULL DEFAULT FALSE,
  owner_delivery_available BOOLEAN NOT NULL DEFAULT FALSE,
  renter_pickup_available BOOLEAN NOT NULL DEFAULT FALSE,
  delivery_pricing_mode ENUM('none', 'fixed', 'per_km', 'quote') NOT NULL DEFAULT 'none',
  delivery_charge DECIMAL(10, 2) NOT NULL DEFAULT 0,
  delivery_radius_km DECIMAL(7, 2) NULL,
  PRIMARY KEY (equipment_id),
  CONSTRAINT fk_equipment_capabilities_equipment FOREIGN KEY (equipment_id) REFERENCES equipment_listings (id) ON DELETE CASCADE,
  CONSTRAINT ck_equipment_capabilities_delivery_charge CHECK (delivery_charge >= 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS equipment_photos (
  id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  equipment_id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  storage_key VARCHAR(255) NOT NULL,
  content_type VARCHAR(80) NOT NULL,
  file_size_bytes INT UNSIGNED NOT NULL,
  sort_order SMALLINT UNSIGNED NOT NULL DEFAULT 0,
  review_status ENUM('pending', 'approved', 'rejected') NOT NULL DEFAULT 'pending',
  uploaded_at_utc DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (id),
  UNIQUE KEY uq_equipment_photos_storage_key (storage_key),
  CONSTRAINT fk_equipment_photos_equipment FOREIGN KEY (equipment_id) REFERENCES equipment_listings (id) ON DELETE CASCADE,
  KEY ix_equipment_photos_order (equipment_id, sort_order)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS availability_blocks (
  id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  equipment_id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  start_at_utc DATETIME(3) NOT NULL,
  end_at_utc DATETIME(3) NOT NULL,
  block_type ENUM('owner_unavailable', 'maintenance', 'confirmed_booking') NOT NULL,
  notes VARCHAR(500) NULL,
  created_by_user_id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  created_at_utc DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (id),
  CONSTRAINT fk_availability_blocks_equipment FOREIGN KEY (equipment_id) REFERENCES equipment_listings (id),
  CONSTRAINT fk_availability_blocks_creator FOREIGN KEY (created_by_user_id) REFERENCES users (id),
  CONSTRAINT ck_availability_blocks_time CHECK (end_at_utc > start_at_utc),
  KEY ix_availability_blocks_period (equipment_id, start_at_utc, end_at_utc)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS permissions (
  permission_code VARCHAR(80) NOT NULL,
  description VARCHAR(255) NOT NULL,
  PRIMARY KEY (permission_code)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

INSERT INTO permissions (permission_code, description)
VALUES
  ('listings.review', 'Review and approve or reject equipment listings'),
  ('users.suspend', 'Suspend or reactivate user accounts'),
  ('villages.manage', 'Manage active villages and service areas')
ON DUPLICATE KEY UPDATE description = VALUES(description);

CREATE TABLE IF NOT EXISTS user_permissions (
  user_id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  permission_code VARCHAR(80) NOT NULL,
  granted_by_user_id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NULL,
  granted_at_utc DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (user_id, permission_code),
  CONSTRAINT fk_user_permissions_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
  CONSTRAINT fk_user_permissions_permission FOREIGN KEY (permission_code) REFERENCES permissions (permission_code),
  CONSTRAINT fk_user_permissions_grantor FOREIGN KEY (granted_by_user_id) REFERENCES users (id),
  KEY ix_user_permissions_code (permission_code, user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS booking_price_snapshots (
  id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  hourly_rate DECIMAL(10, 2) NOT NULL,
  billable_hours DECIMAL(6, 2) NOT NULL,
  hire_subtotal DECIMAL(12, 2) NOT NULL,
  delivery_charge DECIMAL(10, 2) NOT NULL DEFAULT 0,
  platform_fee DECIMAL(10, 2) NOT NULL DEFAULT 0,
  tax_amount DECIMAL(10, 2) NOT NULL DEFAULT 0,
  discount_amount DECIMAL(10, 2) NOT NULL DEFAULT 0,
  total_amount DECIMAL(12, 2) NOT NULL,
  currency_code CHAR(3) NOT NULL DEFAULT 'INR',
  calculation_version VARCHAR(40) NOT NULL,
  created_at_utc DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (id),
  CONSTRAINT ck_booking_price_snapshot_amounts CHECK (
    hourly_rate >= 0 AND billable_hours > 0 AND hire_subtotal >= 0 AND
    delivery_charge >= 0 AND platform_fee >= 0 AND tax_amount >= 0 AND
    discount_amount >= 0 AND total_amount >= 0
  )
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS bookings (
  id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  booking_reference VARCHAR(32) NOT NULL,
  equipment_id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  renter_user_id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  owner_user_id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  price_snapshot_id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NULL,
  start_at_utc DATETIME(3) NOT NULL,
  end_at_utc DATETIME(3) NOT NULL,
  requested_hours DECIMAL(6, 2) NOT NULL,
  driver_mode ENUM('with_driver', 'self_drive') NOT NULL,
  fulfilment_mode ENUM('owner_delivery', 'renter_pickup') NOT NULL,
  status ENUM('draft', 'requested', 'accepted_awaiting_payment', 'confirmed', 'rejected', 'expired', 'cancelled', 'in_progress', 'completed', 'disputed', 'refund_pending', 'refunded') NOT NULL DEFAULT 'requested',
  created_at_utc DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  updated_at_utc DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  PRIMARY KEY (id),
  UNIQUE KEY uq_bookings_reference (booking_reference),
  CONSTRAINT fk_bookings_equipment FOREIGN KEY (equipment_id) REFERENCES equipment_listings (id),
  CONSTRAINT fk_bookings_renter FOREIGN KEY (renter_user_id) REFERENCES users (id),
  CONSTRAINT fk_bookings_owner FOREIGN KEY (owner_user_id) REFERENCES users (id),
  CONSTRAINT fk_bookings_price_snapshot FOREIGN KEY (price_snapshot_id) REFERENCES booking_price_snapshots (id),
  CONSTRAINT ck_bookings_period CHECK (end_at_utc > start_at_utc AND requested_hours > 0),
  KEY ix_bookings_renter_status (renter_user_id, status, created_at_utc),
  KEY ix_bookings_owner_status (owner_user_id, status, created_at_utc),
  KEY ix_bookings_equipment_period (equipment_id, status, start_at_utc, end_at_utc)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS booking_status_history (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  booking_id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  from_status VARCHAR(40) NULL,
  to_status VARCHAR(40) NOT NULL,
  changed_by_user_id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NULL,
  reason_code VARCHAR(80) NULL,
  notes VARCHAR(1000) NULL,
  created_at_utc DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (id),
  CONSTRAINT fk_booking_status_history_booking FOREIGN KEY (booking_id) REFERENCES bookings (id),
  CONSTRAINT fk_booking_status_history_actor FOREIGN KEY (changed_by_user_id) REFERENCES users (id),
  KEY ix_booking_status_history_booking (booking_id, created_at_utc)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS payments (
  id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  booking_id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  provider VARCHAR(60) NOT NULL,
  provider_order_id VARCHAR(160) NULL,
  provider_payment_id VARCHAR(160) NULL,
  amount DECIMAL(12, 2) NOT NULL,
  currency_code CHAR(3) NOT NULL DEFAULT 'INR',
  status ENUM('created', 'pending', 'authorized', 'captured', 'failed', 'cancelled', 'refunded') NOT NULL DEFAULT 'created',
  idempotency_key VARCHAR(100) NULL,
  created_at_utc DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  updated_at_utc DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  PRIMARY KEY (id),
  CONSTRAINT fk_payments_booking FOREIGN KEY (booking_id) REFERENCES bookings (id),
  CONSTRAINT ck_payments_amount CHECK (amount >= 0),
  UNIQUE KEY uq_payments_provider_payment (provider, provider_payment_id),
  UNIQUE KEY uq_payments_idempotency (idempotency_key),
  KEY ix_payments_booking_status (booking_id, status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS payment_webhook_events (
  id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  provider VARCHAR(60) NOT NULL,
  provider_event_id VARCHAR(180) NOT NULL,
  event_type VARCHAR(120) NOT NULL,
  received_at_utc DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  signature_valid BOOLEAN NOT NULL,
  processing_status ENUM('received', 'processing', 'processed', 'failed', 'ignored') NOT NULL DEFAULT 'received',
  payload_reference VARCHAR(255) NULL,
  processed_at_utc DATETIME(3) NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uq_payment_webhook_provider_event (provider, provider_event_id),
  KEY ix_payment_webhook_status_received (processing_status, received_at_utc)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS refunds (
  id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  payment_id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  provider_refund_id VARCHAR(160) NULL,
  amount DECIMAL(12, 2) NOT NULL,
  reason_code VARCHAR(80) NOT NULL,
  status ENUM('requested', 'pending', 'completed', 'failed', 'cancelled') NOT NULL DEFAULT 'requested',
  requested_at_utc DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  completed_at_utc DATETIME(3) NULL,
  PRIMARY KEY (id),
  CONSTRAINT fk_refunds_payment FOREIGN KEY (payment_id) REFERENCES payments (id),
  CONSTRAINT ck_refunds_amount CHECK (amount > 0),
  KEY ix_refunds_payment_status (payment_id, status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS payouts (
  id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  owner_user_id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  booking_id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  provider_transfer_id VARCHAR(160) NULL,
  amount DECIMAL(12, 2) NOT NULL,
  currency_code CHAR(3) NOT NULL DEFAULT 'INR',
  status ENUM('pending', 'processing', 'settled', 'failed', 'cancelled') NOT NULL DEFAULT 'pending',
  created_at_utc DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  settled_at_utc DATETIME(3) NULL,
  PRIMARY KEY (id),
  CONSTRAINT fk_payouts_owner FOREIGN KEY (owner_user_id) REFERENCES users (id),
  CONSTRAINT fk_payouts_booking FOREIGN KEY (booking_id) REFERENCES bookings (id),
  CONSTRAINT ck_payouts_amount CHECK (amount >= 0),
  KEY ix_payouts_owner_status (owner_user_id, status, created_at_utc)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS ledger_entries (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  booking_id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  payment_id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NULL,
  account_code VARCHAR(80) NOT NULL,
  entry_type ENUM('debit', 'credit') NOT NULL,
  amount DECIMAL(12, 2) NOT NULL,
  currency_code CHAR(3) NOT NULL DEFAULT 'INR',
  external_reference VARCHAR(180) NULL,
  created_at_utc DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (id),
  CONSTRAINT fk_ledger_entries_booking FOREIGN KEY (booking_id) REFERENCES bookings (id),
  CONSTRAINT fk_ledger_entries_payment FOREIGN KEY (payment_id) REFERENCES payments (id),
  CONSTRAINT ck_ledger_entries_amount CHECK (amount > 0),
  KEY ix_ledger_entries_booking (booking_id, created_at_utc)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS commission_settings (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  village_id BIGINT UNSIGNED NULL,
  category_id BIGINT UNSIGNED NULL,
  rate_type ENUM('percentage', 'fixed') NOT NULL,
  rate_value DECIMAL(10, 4) NOT NULL,
  effective_from_utc DATETIME(3) NOT NULL,
  effective_to_utc DATETIME(3) NULL,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_by_user_id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NULL,
  created_at_utc DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (id),
  CONSTRAINT fk_commission_settings_village FOREIGN KEY (village_id) REFERENCES villages (id),
  CONSTRAINT fk_commission_settings_category FOREIGN KEY (category_id) REFERENCES equipment_categories (id),
  CONSTRAINT fk_commission_settings_creator FOREIGN KEY (created_by_user_id) REFERENCES users (id),
  CONSTRAINT ck_commission_settings_value CHECK (rate_value >= 0),
  KEY ix_commission_settings_effective (is_active, effective_from_utc, effective_to_utc)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS notifications (
  id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  user_id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  booking_id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NULL,
  channel ENUM('in_app', 'push', 'sms', 'whatsapp', 'email') NOT NULL DEFAULT 'in_app',
  template_key VARCHAR(100) NOT NULL,
  delivery_status ENUM('queued', 'sent', 'delivered', 'failed', 'read') NOT NULL DEFAULT 'queued',
  provider_message_id VARCHAR(180) NULL,
  created_at_utc DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  delivered_at_utc DATETIME(3) NULL,
  read_at_utc DATETIME(3) NULL,
  PRIMARY KEY (id),
  CONSTRAINT fk_notifications_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
  CONSTRAINT fk_notifications_booking FOREIGN KEY (booking_id) REFERENCES bookings (id),
  KEY ix_notifications_user_status (user_id, delivery_status, created_at_utc)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS verification_records (
  id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  user_id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  verification_type VARCHAR(80) NOT NULL,
  status ENUM('pending', 'verified', 'rejected', 'expired') NOT NULL DEFAULT 'pending',
  provider_reference VARCHAR(180) NULL,
  document_storage_key VARCHAR(255) NULL,
  reviewed_by_user_id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NULL,
  reviewed_at_utc DATETIME(3) NULL,
  expires_at_utc DATETIME(3) NULL,
  created_at_utc DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (id),
  CONSTRAINT fk_verification_records_user FOREIGN KEY (user_id) REFERENCES users (id),
  CONSTRAINT fk_verification_records_reviewer FOREIGN KEY (reviewed_by_user_id) REFERENCES users (id),
  KEY ix_verification_records_user_status (user_id, status, verification_type)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS disputes (
  id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  booking_id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  raised_by_user_id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  category VARCHAR(80) NOT NULL,
  description TEXT NOT NULL,
  status ENUM('open', 'under_review', 'resolved', 'closed') NOT NULL DEFAULT 'open',
  resolution TEXT NULL,
  created_at_utc DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  closed_at_utc DATETIME(3) NULL,
  PRIMARY KEY (id),
  CONSTRAINT fk_disputes_booking FOREIGN KEY (booking_id) REFERENCES bookings (id),
  CONSTRAINT fk_disputes_raiser FOREIGN KEY (raised_by_user_id) REFERENCES users (id),
  KEY ix_disputes_status_created (status, created_at_utc)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS reviews (
  id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  booking_id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  reviewer_user_id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  reviewee_user_id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  rating TINYINT UNSIGNED NOT NULL,
  comment VARCHAR(2000) NULL,
  moderation_status ENUM('pending', 'published', 'hidden') NOT NULL DEFAULT 'pending',
  created_at_utc DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (id),
  UNIQUE KEY uq_reviews_booking_reviewer (booking_id, reviewer_user_id),
  CONSTRAINT fk_reviews_booking FOREIGN KEY (booking_id) REFERENCES bookings (id),
  CONSTRAINT fk_reviews_reviewer FOREIGN KEY (reviewer_user_id) REFERENCES users (id),
  CONSTRAINT fk_reviews_reviewee FOREIGN KEY (reviewee_user_id) REFERENCES users (id),
  CONSTRAINT ck_reviews_rating CHECK (rating BETWEEN 1 AND 5),
  KEY ix_reviews_reviewee_status (reviewee_user_id, moderation_status, created_at_utc)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS audit_logs (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  actor_user_id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NULL,
  action VARCHAR(120) NOT NULL,
  entity_type VARCHAR(80) NOT NULL,
  entity_id VARCHAR(80) NULL,
  correlation_id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NULL,
  metadata JSON NULL,
  created_at_utc DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (id),
  CONSTRAINT fk_audit_logs_actor FOREIGN KEY (actor_user_id) REFERENCES users (id),
  KEY ix_audit_logs_entity (entity_type, entity_id, created_at_utc),
  KEY ix_audit_logs_actor (actor_user_id, created_at_utc)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
