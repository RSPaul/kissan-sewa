import { randomUUID } from 'node:crypto';
import type { RowDataPacket } from 'mysql2';
import { pool, inTransaction } from '../../database/pool.js';
import { paginationSql } from '../../database/pagination.js';
import { HttpError } from '../../errors/http-error.js';
import { encodePhotos, photoPath, readLegacyPhoto, removePhotos } from './photo-storage.js';

export interface ListingInput {
  equipmentType: string;
  equipmentName: string;
  brandModel: string;
  year: number | null;
  horsepower: number | null;
  description: string | null;
  availabilityNote: string | null;
  village: string;
  latitude: number | null;
  longitude: number | null;
  hourlyRate: number;
  minimumHours: number;
  withDriver: boolean;
  selfDrive: boolean;
  delivery: boolean;
  pickup: boolean;
}

export interface ListingPhoto {
  id: string;
  url: string;
  contentType: string;
  fileSizeBytes: number;
  sortOrder: number;
}

export interface EquipmentListing {
  id: string;
  equipmentType: string;
  equipmentName: string;
  brandModel: string;
  year: number | null;
  horsepower: number | null;
  description: string | null;
  availabilityNote: string | null;
  village: string;
  latitude: number | null;
  longitude: number | null;
  hourlyRate: number;
  minimumHours: number;
  withDriver: boolean;
  selfDrive: boolean;
  delivery: boolean;
  pickup: boolean;
  status: string;
  reviewReason: string | null;
  updatedAt: string;
  photos: ListingPhoto[];
  ownerName?: string | null;
  ownerPhoneNumber?: string | null;
}

interface ListingRow extends RowDataPacket {
  id: string;
  equipment_type_label: string;
  title: string;
  make: string | null;
  model: string | null;
  model_year: number | null;
  horsepower: number | null;
  description: string | null;
  availability_note: string | null;
  village_name: string;
  latitude: number | string | null;
  longitude: number | string | null;
  hourly_rate: number;
  minimum_hours: number;
  with_driver_available: number;
  self_drive_available: number;
  owner_delivery_available: number;
  renter_pickup_available: number;
  status: string;
  review_reason: string | null;
  updated_at_utc: Date;
  owner_full_name: string | null;
  owner_phone_number: string | null;
}

interface PhotoRow extends RowDataPacket {
  id: string;
  equipment_id: string;
  content_type: string;
  file_size_bytes: number;
  sort_order: number;
}

interface PhotoContentRow extends RowDataPacket {
  storage_key: string | null;
  image_base64: string | null;
  content_type: string;
}

async function photoResponse(
  row: PhotoContentRow,
): Promise<{ data: Buffer; contentType: string }> {
  if (row.image_base64 !== null) {
    return { data: Buffer.from(row.image_base64, 'base64'), contentType: row.content_type };
  }
  if (row.storage_key !== null) {
    return {
      data: await readLegacyPhoto(row.storage_key),
      contentType: row.content_type,
    };
  }
  throw new HttpError(404, 'PHOTO_NOT_FOUND', 'This photo could not be found.');
}

const listingSelect = `
  SELECT e.id, e.equipment_type_label, e.title, t.make, t.model, t.model_year, t.horsepower,
         e.description, e.availability_note, e.village_name, e.latitude, e.longitude,
         r.hourly_rate, r.minimum_hours,
         c.with_driver_available, c.self_drive_available, c.owner_delivery_available,
         c.renter_pickup_available, e.status, e.review_reason, e.updated_at_utc,
         p.full_name AS owner_full_name, u.phone_number AS owner_phone_number
  FROM equipment_listings e
  LEFT JOIN tractor_details t ON t.equipment_id = e.id
  LEFT JOIN equipment_rates r ON r.equipment_id = e.id AND r.is_active = TRUE
  LEFT JOIN equipment_capabilities c ON c.equipment_id = e.id
  JOIN users u ON u.id = e.owner_user_id
  LEFT JOIN user_profiles p ON p.user_id = u.id
`;

function mapListing(
  row: ListingRow,
  photos: ListingPhoto[] = [],
  includeOwner = false,
): EquipmentListing {
  return {
    id: row.id,
    equipmentType: row.equipment_type_label,
    equipmentName: row.title,
    brandModel: [row.make, row.model].filter(Boolean).join(' '),
    year: row.model_year,
    horsepower: row.horsepower,
    description: row.description,
    availabilityNote: row.availability_note,
    village: row.village_name,
    latitude: row.latitude === null ? null : Number(row.latitude),
    longitude: row.longitude === null ? null : Number(row.longitude),
    hourlyRate: row.hourly_rate,
    minimumHours: row.minimum_hours,
    withDriver: Boolean(row.with_driver_available),
    selfDrive: Boolean(row.self_drive_available),
    delivery: Boolean(row.owner_delivery_available),
    pickup: Boolean(row.renter_pickup_available),
    status: row.status,
    reviewReason: row.review_reason,
    updatedAt: row.updated_at_utc.toISOString(),
    photos,
    ...(includeOwner
      ? { ownerName: row.owner_full_name, ownerPhoneNumber: row.owner_phone_number }
      : {}),
  };
}

async function categoryFor(equipmentType: string): Promise<{ id: number | null; code: string | null }> {
  const [rows] = await pool.execute<RowDataPacket[]>(
    'SELECT id, code FROM equipment_categories WHERE LOWER(name) = LOWER(?) OR code = LOWER(?) LIMIT 1',
    [equipmentType, equipmentType.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-')],
  );
  return rows[0]
    ? { id: Number(rows[0]['id']), code: String(rows[0]['code']) }
    : { id: null, code: null };
}

async function getPhotos(
  equipmentIds: string[],
  routePrefix = 'listings',
): Promise<Map<string, ListingPhoto[]>> {
  const result = new Map<string, ListingPhoto[]>();
  if (!equipmentIds.length) return result;

  const placeholders = equipmentIds.map(() => '?').join(', ');
  const [rows] = await pool.execute<PhotoRow[]>(
    `SELECT id, equipment_id, content_type, file_size_bytes, sort_order
     FROM equipment_photos WHERE equipment_id IN (${placeholders}) ORDER BY sort_order, uploaded_at_utc`,
    equipmentIds,
  );
  for (const row of rows) {
    const listingPhotos = result.get(row.equipment_id) ?? [];
    listingPhotos.push({
      id: row.id,
      url: `/api/v1/${routePrefix}/${encodeURIComponent(row.equipment_id)}/photos/${encodeURIComponent(row.id)}`,
      contentType: row.content_type,
      fileSizeBytes: row.file_size_bytes,
      sortOrder: row.sort_order,
    });
    result.set(row.equipment_id, listingPhotos);
  }
  return result;
}

export async function listOwnerListings(ownerId: string, limit: number, offset: number): Promise<EquipmentListing[]> {
  const [rows] = await pool.execute<ListingRow[]>(
    `${listingSelect} WHERE e.owner_user_id = ? ORDER BY e.updated_at_utc DESC ${paginationSql(limit, offset)}`,
    [ownerId],
  );
  const photos = await getPhotos(rows.map((row) => row.id));
  return rows.map((row) => mapListing(row, photos.get(row.id)));
}

async function listAdminListings(
  status: 'pending_review' | 'verified',
  limit: number,
  offset: number,
): Promise<EquipmentListing[]> {
  const orderBy =
    status === 'pending_review'
      ? 'e.submitted_at_utc ASC, e.id ASC'
      : 'e.reviewed_at_utc DESC, e.id ASC';
  const [rows] = await pool.execute<ListingRow[]>(
    `${listingSelect}
     WHERE e.status = ?
     ORDER BY ${orderBy}
     ${paginationSql(limit, offset)}`,
    [status],
  );
  const photos = await getPhotos(rows.map((row) => row.id), 'admin/listings');
  return rows.map((row) => mapListing(row, photos.get(row.id), true));
}

export function listPendingReviewListings(limit: number, offset: number): Promise<EquipmentListing[]> {
  return listAdminListings('pending_review', limit, offset);
}

export function listApprovedListings(limit: number, offset: number): Promise<EquipmentListing[]> {
  return listAdminListings('verified', limit, offset);
}

export async function listMarketplaceListings(
  limit: number,
  offset: number,
): Promise<EquipmentListing[]> {
  const [rows] = await pool.execute<ListingRow[]>(
    `${listingSelect}
     WHERE e.status = 'verified' AND u.account_status = 'active'
     ORDER BY e.reviewed_at_utc DESC, e.id ASC
     ${paginationSql(limit, offset)}`,
    [],
  );
  const photos = await getPhotos(rows.map((row) => row.id), 'marketplace/listings');
  return rows.map((row) => mapListing(row, photos.get(row.id)));
}

export async function getMarketplacePhoto(
  listingId: string,
  photoId: string,
): Promise<{ data: Buffer; contentType: string }> {
  const [rows] = await pool.execute<PhotoContentRow[]>(
    `SELECT p.storage_key, p.image_base64, p.content_type
     FROM equipment_photos p
     JOIN equipment_listings e ON e.id = p.equipment_id
     JOIN users u ON u.id = e.owner_user_id
     WHERE p.id = ? AND e.id = ? AND e.status = 'verified' AND u.account_status = 'active'
     LIMIT 1`,
    [photoId, listingId],
  );
  if (!rows[0]) throw new HttpError(404, 'PHOTO_NOT_FOUND', 'This photo could not be found.');
  return photoResponse(rows[0]);
}

export async function getOwnerListing(ownerId: string, listingId: string): Promise<EquipmentListing> {
  const [rows] = await pool.execute<ListingRow[]>(
    `${listingSelect} WHERE e.owner_user_id = ? AND e.id = ? LIMIT 1`,
    [ownerId, listingId],
  );
  if (!rows[0]) throw new HttpError(404, 'LISTING_NOT_FOUND', 'This listing could not be found.');
  const photos = await getPhotos([listingId]);
  return mapListing(rows[0], photos.get(listingId));
}

export async function updateOwnerListingLocation(
  ownerId: string,
  listingId: string,
  latitude: number,
  longitude: number,
): Promise<EquipmentListing> {
  const [rows] = await pool.execute<RowDataPacket[]>(
    'SELECT id FROM equipment_listings WHERE id = ? AND owner_user_id = ? LIMIT 1',
    [listingId, ownerId],
  );
  if (!rows[0]) throw new HttpError(404, 'LISTING_NOT_FOUND', 'This listing could not be found.');

  await pool.execute(
    'UPDATE equipment_listings SET latitude = ?, longitude = ? WHERE id = ? AND owner_user_id = ?',
    [latitude, longitude, listingId, ownerId],
  );
  return getOwnerListing(ownerId, listingId);
}

export async function saveOwnerListing(
  ownerId: string,
  input: ListingInput,
  files: Express.Multer.File[],
  listingId?: string,
): Promise<EquipmentListing> {
  const photosToStore = encodePhotos(files);
  const id = listingId ?? randomUUID();
  const category = await categoryFor(input.equipmentType);

  await inTransaction(async (connection) => {
    if (listingId) {
      const [rows] = await connection.execute<RowDataPacket[]>(
        'SELECT status FROM equipment_listings WHERE id = ? AND owner_user_id = ? FOR UPDATE',
        [listingId, ownerId],
      );
      const status = rows[0]?.['status'];
      if (!status) throw new HttpError(404, 'LISTING_NOT_FOUND', 'This listing could not be found.');
      if (!['draft', 'changes_requested'].includes(String(status))) {
        throw new HttpError(
          409,
          'LISTING_NOT_EDITABLE',
          'Only drafts or listings requiring changes can be edited.',
        );
      }
      const [photoCounts] = await connection.execute<RowDataPacket[]>(
        'SELECT COUNT(*) AS photo_count FROM equipment_photos WHERE equipment_id = ?',
        [listingId],
      );
      if (Number(photoCounts[0]?.['photo_count'] ?? 0) + photosToStore.length > 3) {
        throw new HttpError(400, 'TOO_MANY_PHOTOS', 'A listing can have no more than three photos.');
      }

      await connection.execute(
        `UPDATE equipment_listings SET category_id = ?, equipment_type_label = ?, village_name = ?,
         title = ?, description = ?, availability_note = ?, latitude = ?, longitude = ?,
         review_reason = NULL WHERE id = ?`,
        [
          category.id,
          input.equipmentType,
          input.village,
          input.equipmentName,
          input.description,
          input.availabilityNote,
          input.latitude,
          input.longitude,
          listingId,
        ],
      );
    } else {
      await connection.execute(
        `INSERT INTO equipment_listings
         (id, owner_user_id, category_id, equipment_type_label, village_name, title, description,
          availability_note, latitude, longitude)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          id,
          ownerId,
          category.id,
          input.equipmentType,
          input.village,
          input.equipmentName,
          input.description,
          input.availabilityNote,
          input.latitude,
          input.longitude,
        ],
      );
    }

    if (category.code === 'tractor') {
      await connection.execute(
        `INSERT INTO tractor_details (equipment_id, make, model, model_year, horsepower)
         VALUES (?, ?, NULL, ?, ?)
         ON DUPLICATE KEY UPDATE make = VALUES(make), model_year = VALUES(model_year), horsepower = VALUES(horsepower)`,
        [id, input.brandModel || null, input.year, input.horsepower],
      );
    } else {
      await connection.execute('DELETE FROM tractor_details WHERE equipment_id = ?', [id]);
    }

    await connection.execute(
      `UPDATE equipment_rates SET is_active = FALSE, effective_to_utc = UTC_TIMESTAMP(3)
       WHERE equipment_id = ? AND is_active = TRUE`,
      [id],
    );
    await connection.execute(
      'INSERT INTO equipment_rates (equipment_id, hourly_rate, minimum_hours) VALUES (?, ?, ?)',
      [id, input.hourlyRate, input.minimumHours],
    );
    await connection.execute(
      `INSERT INTO equipment_capabilities
         (equipment_id, with_driver_available, self_drive_available, owner_delivery_available, renter_pickup_available)
       VALUES (?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE
         with_driver_available = VALUES(with_driver_available),
         self_drive_available = VALUES(self_drive_available),
         owner_delivery_available = VALUES(owner_delivery_available),
         renter_pickup_available = VALUES(renter_pickup_available)`,
      [id, input.withDriver, input.selfDrive, input.delivery, input.pickup],
    );

    for (const [index, photo] of photosToStore.entries()) {
      await connection.execute(
        `INSERT INTO equipment_photos
           (id, equipment_id, storage_key, image_base64, content_type, file_size_bytes, sort_order)
         VALUES (?, ?, NULL, ?, ?, ?, ?)`,
        [randomUUID(), id, photo.base64Data, photo.contentType, photo.fileSizeBytes, index],
      );
    }
  });
  return getOwnerListing(ownerId, id);
}

export async function submitOwnerListing(ownerId: string, listingId: string): Promise<EquipmentListing> {
  await inTransaction(async (connection) => {
    const [rows] = await connection.execute<RowDataPacket[]>(
      `SELECT e.status, e.title, e.equipment_type_label, e.village_name, e.latitude, e.longitude,
              r.hourly_rate, r.minimum_hours,
              c.with_driver_available, c.self_drive_available, c.owner_delivery_available, c.renter_pickup_available,
              (SELECT COUNT(*) FROM equipment_photos p WHERE p.equipment_id = e.id) AS photo_count
       FROM equipment_listings e
       LEFT JOIN equipment_rates r ON r.equipment_id = e.id AND r.is_active = TRUE
       LEFT JOIN equipment_capabilities c ON c.equipment_id = e.id
       WHERE e.id = ? AND e.owner_user_id = ? FOR UPDATE`,
      [listingId, ownerId],
    );
    const listing = rows[0];
    if (!listing) throw new HttpError(404, 'LISTING_NOT_FOUND', 'This listing could not be found.');
    if (!['draft', 'changes_requested'].includes(String(listing['status']))) {
      throw new HttpError(409, 'LISTING_NOT_SUBMITTABLE', 'This listing cannot be sent for review in its current state.');
    }
    if (
      !listing['title'] ||
      !listing['equipment_type_label'] ||
      !listing['village_name'] ||
      listing['latitude'] === null ||
      listing['longitude'] === null ||
      Number(listing['hourly_rate']) <= 0 ||
      Number(listing['minimum_hours']) <= 0 ||
      Number(listing['photo_count']) < 1 ||
      (!listing['with_driver_available'] && !listing['self_drive_available']) ||
      (!listing['owner_delivery_available'] && !listing['renter_pickup_available'])
    ) {
      throw new HttpError(400, 'LISTING_INCOMPLETE', 'Complete the required listing details and add at least one photo before review.');
    }

    await connection.execute(
      `UPDATE equipment_listings
       SET status = 'pending_review', submitted_at_utc = UTC_TIMESTAMP(3),
           reviewed_by_user_id = NULL, reviewed_at_utc = NULL, review_reason = NULL
       WHERE id = ?`,
      [listingId],
    );
    await connection.execute(
      `INSERT INTO audit_logs (actor_user_id, action, entity_type, entity_id, metadata)
       VALUES (?, 'listing.submitted', 'equipment_listing', ?, JSON_OBJECT('status', 'pending_review'))`,
      [ownerId, listingId],
    );
  });
  return getOwnerListing(ownerId, listingId);
}

export async function deleteOwnerListing(ownerId: string, listingId: string): Promise<void> {
  const storageKeys = await inTransaction(async (connection) => {
    const [rows] = await connection.execute<RowDataPacket[]>(
      `SELECT e.status, p.storage_key FROM equipment_listings e
       LEFT JOIN equipment_photos p ON p.equipment_id = e.id
       WHERE e.id = ? AND e.owner_user_id = ? FOR UPDATE`,
      [listingId, ownerId],
    );
    if (!rows.length) throw new HttpError(404, 'LISTING_NOT_FOUND', 'This listing could not be found.');
    if (String(rows[0]?.['status']) !== 'draft') {
      throw new HttpError(409, 'LISTING_NOT_DELETABLE', 'Only draft listings can be deleted.');
    }
    const keys = rows.map((row) => row['storage_key']).filter((key): key is string => typeof key === 'string');
    await connection.execute('DELETE FROM equipment_listings WHERE id = ?', [listingId]);
    return keys;
  });
  await removePhotos(storageKeys.map(photoPath));
}

export async function deleteOwnerPhoto(ownerId: string, listingId: string, photoId: string): Promise<void> {
  const legacyStorageKey = await inTransaction(async (connection) => {
    const [rows] = await connection.execute<RowDataPacket[]>(
      `SELECT e.status, p.storage_key FROM equipment_listings e
       JOIN equipment_photos p ON p.equipment_id = e.id
       WHERE e.id = ? AND e.owner_user_id = ? AND p.id = ? FOR UPDATE`,
      [listingId, ownerId, photoId],
    );
    if (!rows[0]) throw new HttpError(404, 'PHOTO_NOT_FOUND', 'This photo could not be found.');
    if (!['draft', 'changes_requested'].includes(String(rows[0]['status']))) {
      throw new HttpError(409, 'LISTING_NOT_EDITABLE', 'Photos can only be removed from editable listings.');
    }
    await connection.execute('DELETE FROM equipment_photos WHERE id = ?', [photoId]);
    return typeof rows[0]['storage_key'] === 'string' ? String(rows[0]['storage_key']) : null;
  });
  if (legacyStorageKey) await removePhotos([photoPath(legacyStorageKey)]);
}

export async function getOwnerPhoto(
  ownerId: string,
  listingId: string,
  photoId: string,
): Promise<{ data: Buffer; contentType: string }> {
  const [rows] = await pool.execute<PhotoContentRow[]>(
    `SELECT p.storage_key, p.image_base64, p.content_type
     FROM equipment_photos p
     JOIN equipment_listings e ON e.id = p.equipment_id
     WHERE p.id = ? AND e.id = ? AND e.owner_user_id = ? LIMIT 1`,
    [photoId, listingId, ownerId],
  );
  if (!rows[0]) throw new HttpError(404, 'PHOTO_NOT_FOUND', 'This photo could not be found.');
  return photoResponse(rows[0]);
}

export async function getAdminListingPhoto(
  listingId: string,
  photoId: string,
): Promise<{ data: Buffer; contentType: string }> {
  const [rows] = await pool.execute<PhotoContentRow[]>(
    `SELECT p.storage_key, p.image_base64, p.content_type
     FROM equipment_photos p
     JOIN equipment_listings e ON e.id = p.equipment_id
     WHERE p.id = ? AND e.id = ? AND e.status IN ('pending_review', 'verified')
     LIMIT 1`,
    [photoId, listingId],
  );
  if (!rows[0]) throw new HttpError(404, 'PHOTO_NOT_FOUND', 'This photo could not be found.');
  return photoResponse(rows[0]);
}

export async function reviewListing(
  reviewerId: string,
  listingId: string,
  decision: 'verified' | 'rejected' | 'changes_requested',
  reason: string | null,
): Promise<void> {
  await inTransaction(async (connection) => {
    const [rows] = await connection.execute<RowDataPacket[]>(
      'SELECT status FROM equipment_listings WHERE id = ? FOR UPDATE',
      [listingId],
    );
    if (!rows[0]) throw new HttpError(404, 'LISTING_NOT_FOUND', 'This listing could not be found.');
    if (!['pending_review', 'changes_requested'].includes(String(rows[0]['status']))) {
      throw new HttpError(409, 'LISTING_NOT_REVIEWABLE', 'This listing is not waiting for review.');
    }

    await connection.execute(
      `UPDATE equipment_listings SET status = ?, reviewed_by_user_id = ?, reviewed_at_utc = UTC_TIMESTAMP(3),
       review_reason = ? WHERE id = ?`,
      [decision, reviewerId, reason, listingId],
    );
    await connection.execute(
      `INSERT INTO listing_reviews (equipment_id, reviewer_user_id, decision, reason)
       VALUES (?, ?, ?, ?)`,
      [listingId, reviewerId, decision, reason],
    );
    await connection.execute(
      `INSERT INTO audit_logs (actor_user_id, action, entity_type, entity_id, metadata)
       VALUES (?, 'listing.reviewed', 'equipment_listing', ?, JSON_OBJECT('decision', ?, 'reason', ?))`,
      [reviewerId, listingId, decision, reason],
    );
  });
}
