CREATE TABLE IF NOT EXISTS application_settings (
  setting_key VARCHAR(64) NOT NULL,
  setting_value VARCHAR(255) NOT NULL,
  updated_by_user_id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NULL,
  updated_at_utc DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  PRIMARY KEY (setting_key),
  CONSTRAINT fk_application_settings_updated_by FOREIGN KEY (updated_by_user_id) REFERENCES users (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

INSERT IGNORE INTO application_settings (setting_key, setting_value)
VALUES ('application_online', 'true');

INSERT INTO permissions (permission_code, description)
VALUES
  ('users.view', 'View member accounts in the administrator console'),
  ('settings.manage', 'Manage application availability and commissions')
ON DUPLICATE KEY UPDATE description = VALUES(description);
