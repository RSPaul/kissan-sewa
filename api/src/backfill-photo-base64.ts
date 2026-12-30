import type { ResultSetHeader, RowDataPacket } from 'mysql2';
import { pool } from './database/pool.js';
import { photoPath, readLegacyPhoto, removePhotos } from './modules/listings/photo-storage.js';

interface LegacyPhotoRow extends RowDataPacket {
  id: string;
  storage_key: string;
}

try {
  const [photos] = await pool.execute<LegacyPhotoRow[]>(
    `SELECT id, storage_key FROM equipment_photos
     WHERE storage_key IS NOT NULL AND image_base64 IS NULL`,
  );

  for (const photo of photos) {
    const storageKey = photo.storage_key;
    const data = await readLegacyPhoto(storageKey);
    const [result] = await pool.execute<ResultSetHeader>(
      `UPDATE equipment_photos SET image_base64 = ?, storage_key = NULL
       WHERE id = ? AND storage_key = ? AND image_base64 IS NULL`,
      [data.toString('base64'), photo.id, storageKey],
    );
    if (result.affectedRows === 1) {
      await removePhotos([photoPath(storageKey)]);
      console.log(`Backfilled photo ${photo.id}`);
    }
  }
} finally {
  await pool.end();
}
