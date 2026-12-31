import { randomUUID } from 'node:crypto';
import type { PoolConnection, RowDataPacket } from 'mysql2/promise';
import { pool, inTransaction } from '../../database/pool.js';
import { paginationSql } from '../../database/pagination.js';
import { HttpError } from '../../errors/http-error.js';

export type BookingStatus =
  | 'requested'
  | 'confirmed'
  | 'rejected'
  | 'cancelled'
  | 'in_progress'
  | 'completed'
  | 'disputed'
  | 'refund_pending'
  | 'refunded'
  | 'expired'
  | 'accepted_awaiting_payment'
  | 'draft';

export interface BookingInput {
  equipmentId: string;
  startAt: string;
  endAt: string;
  driverMode: 'with_driver' | 'self_drive';
  fulfilmentMode: 'owner_delivery' | 'renter_pickup';
}

export interface BookingRecord {
  id: string;
  bookingReference: string;
  equipmentId: string;
  equipmentName: string;
  village: string;
  renterName: string | null;
  ownerName: string | null;
  startAt: string;
  endAt: string;
  requestedHours: number;
  estimatedTotal: number;
  currencyCode: string;
  driverMode: BookingInput['driverMode'];
  fulfilmentMode: BookingInput['fulfilmentMode'];
  status: BookingStatus;
  createdAt: string;
}

interface ListingBookingRow extends RowDataPacket {
  owner_user_id: string;
  status: string;
  account_status: string;
  hourly_rate: number;
  minimum_hours: number;
  with_driver_available: number | null;
  self_drive_available: number | null;
  owner_delivery_available: number | null;
  renter_pickup_available: number | null;
}

interface BookingRow extends RowDataPacket {
  id: string;
  booking_reference: string;
  equipment_id: string;
  equipment_name: string;
  village_name: string;
  renter_name: string | null;
  owner_name: string | null;
  start_at_utc: Date | string;
  end_at_utc: Date | string;
  requested_hours: number;
  estimated_total: number | null;
  currency_code: string | null;
  driver_mode: BookingInput['driverMode'];
  fulfilment_mode: BookingInput['fulfilmentMode'];
  status: BookingStatus;
  created_at_utc: Date | string;
}

interface BookingLocatorRow extends RowDataPacket {
  equipment_id: string;
}

interface BookingStateRow extends RowDataPacket {
  status: BookingStatus;
  start_at_utc: Date | string;
  end_at_utc: Date | string;
}

interface LockedListingRow extends RowDataPacket {
  status: string;
}

function toMysqlDate(date: Date): string {
  return date.toISOString().slice(0, 23).replace('T', ' ');
}

function toIsoDate(value: Date | string): string {
  if (value instanceof Date) return value.toISOString();
  const normalized = value.includes('T') ? value : `${value.replace(' ', 'T')}Z`;
  return new Date(normalized).toISOString();
}

function mapBooking(row: BookingRow): BookingRecord {
  return {
    id: row.id,
    bookingReference: row.booking_reference,
    equipmentId: row.equipment_id,
    equipmentName: row.equipment_name,
    village: row.village_name,
    renterName: row.renter_name,
    ownerName: row.owner_name,
    startAt: toIsoDate(row.start_at_utc),
    endAt: toIsoDate(row.end_at_utc),
    requestedHours: Number(row.requested_hours),
    estimatedTotal: Number(row.estimated_total ?? 0),
    currencyCode: row.currency_code ?? 'INR',
    driverMode: row.driver_mode,
    fulfilmentMode: row.fulfilment_mode,
    status: row.status,
    createdAt: toIsoDate(row.created_at_utc),
  };
}

async function assertScheduleAvailable(
  connection: PoolConnection,
  equipmentId: string,
  startAt: string,
  endAt: string,
  excludeBookingId?: string,
): Promise<void> {
  const exclusion = excludeBookingId ? 'AND id <> ?' : '';
  const bookingParameters = excludeBookingId
    ? [equipmentId, endAt, startAt, excludeBookingId]
    : [equipmentId, endAt, startAt];
  const [bookings] = await connection.execute<RowDataPacket[]>(
    `SELECT id FROM bookings
     WHERE equipment_id = ? AND status IN ('confirmed', 'in_progress')
       AND start_at_utc < ? AND end_at_utc > ? ${exclusion}
     LIMIT 1`,
    bookingParameters,
  );
  if (bookings.length) {
    throw new HttpError(409, 'BOOKING_TIME_UNAVAILABLE', 'This equipment is already booked for that time.');
  }

  const [blocks] = await connection.execute<RowDataPacket[]>(
    `SELECT id FROM availability_blocks
     WHERE equipment_id = ? AND block_type IN ('owner_unavailable', 'maintenance', 'confirmed_booking')
       AND start_at_utc < ? AND end_at_utc > ?
     LIMIT 1`,
    [equipmentId, endAt, startAt],
  );
  if (blocks.length) {
    throw new HttpError(409, 'BOOKING_TIME_UNAVAILABLE', 'This equipment is not available for that time.');
  }
}

async function recordStatusChange(
  connection: PoolConnection,
  bookingId: string,
  fromStatus: BookingStatus | null,
  toStatus: BookingStatus,
  actorId: string,
  reasonCode: string,
): Promise<void> {
  await connection.execute(
    `INSERT INTO booking_status_history
       (booking_id, from_status, to_status, changed_by_user_id, reason_code)
     VALUES (?, ?, ?, ?, ?)`,
    [bookingId, fromStatus, toStatus, actorId, reasonCode],
  );
}

const bookingSelect = `
  SELECT b.id, b.booking_reference, b.equipment_id, e.title AS equipment_name, e.village_name,
         renter_profile.full_name AS renter_name, owner_profile.full_name AS owner_name,
         b.start_at_utc, b.end_at_utc, b.requested_hours, ps.total_amount AS estimated_total,
         ps.currency_code, b.driver_mode, b.fulfilment_mode, b.status, b.created_at_utc
  FROM bookings b
  JOIN equipment_listings e ON e.id = b.equipment_id
  LEFT JOIN user_profiles renter_profile ON renter_profile.user_id = b.renter_user_id
  LEFT JOIN user_profiles owner_profile ON owner_profile.user_id = b.owner_user_id
  LEFT JOIN booking_price_snapshots ps ON ps.id = b.price_snapshot_id
`;

async function getBooking(
  bookingId: string,
  userId: string,
  role: 'renter' | 'owner',
): Promise<BookingRecord> {
  const column = role === 'renter' ? 'b.renter_user_id' : 'b.owner_user_id';
  const [rows] = await pool.execute<BookingRow[]>(
    `${bookingSelect} WHERE b.id = ? AND ${column} = ? LIMIT 1`,
    [bookingId, userId],
  );
  if (!rows[0]) throw new HttpError(404, 'BOOKING_NOT_FOUND', 'This booking could not be found.');
  return mapBooking(rows[0]);
}

export async function listBookings(
  userId: string,
  role: 'renter' | 'owner',
  limit: number,
  offset: number,
): Promise<BookingRecord[]> {
  const column = role === 'renter' ? 'b.renter_user_id' : 'b.owner_user_id';
  const [rows] = await pool.execute<BookingRow[]>(
    `${bookingSelect}
     WHERE ${column} = ?
     ORDER BY CASE b.status
       WHEN 'requested' THEN 0 WHEN 'confirmed' THEN 1 ELSE 2
     END, b.start_at_utc ASC, b.created_at_utc DESC
     ${paginationSql(limit, offset)}`,
    [userId],
  );
  return rows.map(mapBooking);
}

export async function createBooking(
  renterId: string,
  input: BookingInput,
): Promise<BookingRecord> {
  const start = new Date(input.startAt);
  const end = new Date(input.endAt);
  const now = Date.now();
  if (
    !Number.isFinite(start.getTime()) ||
    !Number.isFinite(end.getTime()) ||
    start.getTime() <= now ||
    end.getTime() <= start.getTime()
  ) {
    throw new HttpError(400, 'INVALID_BOOKING_PERIOD', 'Choose a future start and an end time after it.');
  }

  const requestedHours = Number(((end.getTime() - start.getTime()) / 3_600_000).toFixed(2));
  if (requestedHours <= 0 || requestedHours > 9999.99) {
    throw new HttpError(400, 'INVALID_BOOKING_PERIOD', 'The requested booking duration is invalid.');
  }

  const bookingId = randomUUID();
  const reference = bookingId.replaceAll('-', '').toUpperCase();
  const snapshotId = randomUUID();
  const startAt = toMysqlDate(start);
  const endAt = toMysqlDate(end);

  await inTransaction(async (connection) => {
    const [listings] = await connection.execute<RowDataPacket[]>(
      `SELECT e.owner_user_id, e.status, u.account_status
       FROM equipment_listings e
       JOIN users u ON u.id = e.owner_user_id
       WHERE e.id = ? FOR UPDATE`,
      [input.equipmentId],
    );
    const listing = listings[0];
    if (!listing || listing['status'] !== 'verified' || listing['account_status'] !== 'active') {
      throw new HttpError(404, 'LISTING_NOT_AVAILABLE', 'This equipment is not available for booking.');
    }

    const ownerId = String(listing['owner_user_id']);
    if (ownerId === renterId) {
      throw new HttpError(400, 'OWN_LISTING_BOOKING', 'You cannot request to book your own equipment.');
    }

    const [options] = await connection.execute<ListingBookingRow[]>(
      `SELECT e.owner_user_id, e.status, u.account_status, r.hourly_rate, r.minimum_hours,
              c.with_driver_available, c.self_drive_available,
              c.owner_delivery_available, c.renter_pickup_available
       FROM equipment_listings e
       JOIN users u ON u.id = e.owner_user_id
       JOIN equipment_rates r ON r.equipment_id = e.id AND r.is_active = TRUE
       LEFT JOIN equipment_capabilities c ON c.equipment_id = e.id
       WHERE e.id = ? LIMIT 1`,
      [input.equipmentId],
    );
    const details = options[0];
    if (!details) {
      throw new HttpError(409, 'LISTING_NOT_AVAILABLE', 'This equipment is missing active rental details.');
    }
    if (
      (input.driverMode === 'with_driver' && !details.with_driver_available) ||
      (input.driverMode === 'self_drive' && !details.self_drive_available)
    ) {
      throw new HttpError(400, 'DRIVER_MODE_UNAVAILABLE', 'The selected operating option is unavailable.');
    }
    if (
      (input.fulfilmentMode === 'owner_delivery' && !details.owner_delivery_available) ||
      (input.fulfilmentMode === 'renter_pickup' && !details.renter_pickup_available)
    ) {
      throw new HttpError(400, 'FULFILMENT_MODE_UNAVAILABLE', 'The selected handover option is unavailable.');
    }

    const minimumHours = Number(details.minimum_hours);
    if (requestedHours < minimumHours) {
      throw new HttpError(
        400,
        'MINIMUM_BOOKING_DURATION',
        `This equipment requires a minimum booking of ${minimumHours} hours.`,
      );
    }

    await assertScheduleAvailable(connection, input.equipmentId, startAt, endAt);

    const hourlyRate = Number(details.hourly_rate);
    const billableHours = Math.max(requestedHours, minimumHours);
    const total = Number((hourlyRate * billableHours).toFixed(2));
    await connection.execute(
      `INSERT INTO booking_price_snapshots
         (id, hourly_rate, billable_hours, hire_subtotal, total_amount, currency_code, calculation_version)
       VALUES (?, ?, ?, ?, ?, 'INR', 'booking-request-v1')`,
      [snapshotId, hourlyRate, billableHours, total, total],
    );
    await connection.execute(
      `INSERT INTO bookings
         (id, booking_reference, equipment_id, renter_user_id, owner_user_id, price_snapshot_id,
          start_at_utc, end_at_utc, requested_hours, driver_mode, fulfilment_mode, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'requested')`,
      [
        bookingId,
        reference,
        input.equipmentId,
        renterId,
        ownerId,
        snapshotId,
        startAt,
        endAt,
        requestedHours,
        input.driverMode,
        input.fulfilmentMode,
      ],
    );
    await recordStatusChange(connection, bookingId, null, 'requested', renterId, 'renter_requested');
  });

  return getBooking(bookingId, renterId, 'renter');
}

export async function decideBooking(
  ownerId: string,
  bookingId: string,
  decision: 'approve' | 'reject',
): Promise<BookingRecord> {
  await inTransaction(async (connection) => {
    const [locators] = await connection.execute<BookingLocatorRow[]>(
      'SELECT equipment_id FROM bookings WHERE id = ? AND owner_user_id = ? LIMIT 1',
      [bookingId, ownerId],
    );
    if (!locators[0]) throw new HttpError(404, 'BOOKING_NOT_FOUND', 'This booking could not be found.');

    const [lockedListings] = await connection.execute<LockedListingRow[]>(
      'SELECT status FROM equipment_listings WHERE id = ? FOR UPDATE',
      [locators[0].equipment_id],
    );
    if (decision === 'approve' && lockedListings[0]?.status !== 'verified') {
      throw new HttpError(409, 'LISTING_NOT_AVAILABLE', 'This equipment is no longer available for booking.');
    }
    const [rows] = await connection.execute<BookingStateRow[]>(
      `SELECT status, start_at_utc, end_at_utc FROM bookings
       WHERE id = ? AND owner_user_id = ? FOR UPDATE`,
      [bookingId, ownerId],
    );
    const booking = rows[0];
    if (!booking) throw new HttpError(404, 'BOOKING_NOT_FOUND', 'This booking could not be found.');
    if (booking.status !== 'requested') {
      throw new HttpError(409, 'BOOKING_ALREADY_DECIDED', 'This booking request has already been handled.');
    }

    const nextStatus = decision === 'approve' ? 'confirmed' : 'rejected';
    if (decision === 'approve') {
      await assertScheduleAvailable(
        connection,
        locators[0].equipment_id,
        toMysqlDate(new Date(booking.start_at_utc)),
        toMysqlDate(new Date(booking.end_at_utc)),
        bookingId,
      );
    }
    await connection.execute('UPDATE bookings SET status = ? WHERE id = ?', [nextStatus, bookingId]);
    await recordStatusChange(
      connection,
      bookingId,
      booking.status,
      nextStatus,
      ownerId,
      decision === 'approve' ? 'owner_approved' : 'owner_rejected',
    );
  });

  return getBooking(bookingId, ownerId, 'owner');
}

export async function cancelBooking(renterId: string, bookingId: string): Promise<BookingRecord> {
  await inTransaction(async (connection) => {
    const [rows] = await connection.execute<BookingStateRow[]>(
      `SELECT status FROM bookings WHERE id = ? AND renter_user_id = ? FOR UPDATE`,
      [bookingId, renterId],
    );
    const booking = rows[0];
    if (!booking) throw new HttpError(404, 'BOOKING_NOT_FOUND', 'This booking could not be found.');
    if (booking.status !== 'requested') {
      throw new HttpError(409, 'BOOKING_NOT_CANCELLABLE', 'Only a pending request can be cancelled.');
    }

    await connection.execute('UPDATE bookings SET status = ? WHERE id = ?', ['cancelled', bookingId]);
    await recordStatusChange(connection, bookingId, booking.status, 'cancelled', renterId, 'renter_cancelled');
  });

  return getBooking(bookingId, renterId, 'renter');
}
