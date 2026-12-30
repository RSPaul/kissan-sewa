ALTER TABLE equipment_photos
  MODIFY storage_key VARCHAR(255) NULL,
  ADD COLUMN image_base64 MEDIUMTEXT NULL AFTER storage_key;
