import { beforeEach, describe, expect, it, vi } from 'vitest';

const database = vi.hoisted(() => ({
  poolExecute: vi.fn(),
  connectionExecute: vi.fn(),
}));

vi.mock('../src/database/pool.js', () => ({
  pool: { execute: database.poolExecute },
  inTransaction: (operation: (connection: { execute: typeof database.connectionExecute }) => Promise<unknown>) =>
    operation({ execute: database.connectionExecute }),
}));

import { createBooking, decideBooking } from '../src/modules/bookings/booking.service.js';

function futurePeriod(): { startAt: string; endAt: string } {
  const start = new Date(Date.now() + 60 * 60 * 1000);
  const end = new Date(start.getTime() + 2 * 60 * 60 * 1000);
  return { startAt: start.toISOString(), endAt: end.toISOString() };
}

function prepareCreateQueries(overlap: boolean): void {
  const period = futurePeriod();
  database.connectionExecute.mockImplementation(async (sql: string) => {
    if (sql.includes('FROM equipment_listings e') && sql.includes('FOR UPDATE')) {
      return [[{ owner_user_id: 'owner-id', status: 'verified', account_status: 'active' }], []];
    }
    if (sql.includes('JOIN equipment_rates')) {
      return [
        [
          {
            owner_user_id: 'owner-id',
            status: 'verified',
            account_status: 'active',
            hourly_rate: 900,
            minimum_hours: 1,
            with_driver_available: 1,
            self_drive_available: 0,
            owner_delivery_available: 0,
            renter_pickup_available: 1,
          },
        ],
        [],
      ];
    }
    if (sql.includes('FROM bookings')) {
      return overlap ? [[{ id: 'existing-booking' }], []] : [[], []];
    }
    return [{ affectedRows: 1 }, []];
  });
  database.poolExecute.mockResolvedValue([
    [
      {
        id: 'new-booking',
        booking_reference: 'NEWBOOKING',
        equipment_id: 'equipment-id',
        equipment_name: 'Farm tractor',
        village_name: 'Sample village',
        renter_name: 'Renter',
        owner_name: 'Owner',
        start_at_utc: new Date(period.startAt),
        end_at_utc: new Date(period.endAt),
        requested_hours: 2,
        estimated_total: 1800,
        currency_code: 'INR',
        driver_mode: 'with_driver',
        fulfilment_mode: 'renter_pickup',
        status: 'requested',
        created_at_utc: new Date(),
      },
    ],
    [],
  ]);
}

describe('booking requests', () => {
  beforeEach(() => {
    database.poolExecute.mockReset();
    database.connectionExecute.mockReset();
  });

  it('creates a pending request and records a price snapshot', async () => {
    prepareCreateQueries(false);
    const period = futurePeriod();

    const booking = await createBooking('renter-id', {
      equipmentId: 'equipment-id',
      ...period,
      driverMode: 'with_driver',
      fulfilmentMode: 'renter_pickup',
    });

    expect(booking.status).toBe('requested');
    expect(booking.estimatedTotal).toBe(1800);
    const snapshot = database.connectionExecute.mock.calls.find(([sql]) =>
      String(sql).includes('INSERT INTO booking_price_snapshots'),
    );
    expect(snapshot?.[1]).toEqual(expect.arrayContaining([900, 2, 1800]));
    expect(
      database.connectionExecute.mock.calls.some(([sql]) =>
        String(sql).includes('INSERT INTO booking_status_history'),
      ),
    ).toBe(true);
  });

  it('rejects requests that overlap a confirmed booking', async () => {
    prepareCreateQueries(true);
    const period = futurePeriod();

    await expect(
      createBooking('renter-id', {
        equipmentId: 'equipment-id',
        ...period,
        driverMode: 'with_driver',
        fulfilmentMode: 'renter_pickup',
      }),
    ).rejects.toThrow('already booked');
    expect(
      database.connectionExecute.mock.calls.some(([sql]) =>
        String(sql).includes('INSERT INTO bookings'),
      ),
    ).toBe(false);
  });

  it('does not approve a request if another booking has already taken that period', async () => {
    const period = futurePeriod();
    database.connectionExecute.mockImplementation(async (sql: string) => {
      if (sql.includes('SELECT equipment_id FROM bookings')) {
        return [[{ equipment_id: 'equipment-id' }], []];
      }
      if (sql.includes('SELECT status FROM equipment_listings')) {
        return [[{ status: 'verified' }], []];
      }
      if (sql.includes('SELECT status, start_at_utc, end_at_utc FROM bookings')) {
        return [
          [
            {
              status: 'requested',
              start_at_utc: new Date(period.startAt),
              end_at_utc: new Date(period.endAt),
            },
          ],
          [],
        ];
      }
      if (sql.includes('SELECT id FROM bookings')) return [[{ id: 'existing-booking' }], []];
      return [{ affectedRows: 1 }, []];
    });

    await expect(decideBooking('owner-id', 'booking-id', 'approve')).rejects.toThrow(
      'already booked',
    );
    expect(
      database.connectionExecute.mock.calls.some(([sql]) =>
        String(sql).includes('UPDATE bookings SET status'),
      ),
    ).toBe(false);
  });
});
