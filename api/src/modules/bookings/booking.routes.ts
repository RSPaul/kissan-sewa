import { Router } from 'express';
import { z } from 'zod';
import { HttpError } from '../../errors/http-error.js';
import { authenticate } from '../../middleware/authenticate.js';
import {
  cancelBooking,
  createBooking,
  decideBooking,
  listBookings,
} from './booking.service.js';

export const bookingRouter = Router();
bookingRouter.use(authenticate);

const paginationSchema = z.object({
  limit: z.coerce.number().int().min(1).max(100).default(50),
  offset: z.coerce.number().int().min(0).max(100_000).default(0),
});

const bookingInputSchema = z.object({
  equipmentId: z.string().uuid(),
  startAt: z.string().datetime({ offset: true }),
  endAt: z.string().datetime({ offset: true }),
  driverMode: z.enum(['with_driver', 'self_drive']),
  fulfilmentMode: z.enum(['owner_delivery', 'renter_pickup']),
});

const decisionSchema = z.object({
  decision: z.enum(['approve', 'reject']),
});

function parseBookingId(value: string): string {
  const parsed = z.string().uuid().safeParse(value);
  if (!parsed.success) throw new HttpError(400, 'INVALID_BOOKING_ID', 'The booking ID is invalid.');
  return parsed.data;
}

bookingRouter.get('/mine', async (request, response, next) => {
  try {
    const pagination = paginationSchema.parse(request.query);
    const bookings = await listBookings(
      request.auth!.userId,
      'renter',
      pagination.limit,
      pagination.offset,
    );
    response.json({ data: { bookings, limit: pagination.limit, offset: pagination.offset } });
  } catch (error) {
    next(error);
  }
});

bookingRouter.get('/owner', async (request, response, next) => {
  try {
    const pagination = paginationSchema.parse(request.query);
    const bookings = await listBookings(
      request.auth!.userId,
      'owner',
      pagination.limit,
      pagination.offset,
    );
    response.json({ data: { bookings, limit: pagination.limit, offset: pagination.offset } });
  } catch (error) {
    next(error);
  }
});

bookingRouter.post('/', async (request, response, next) => {
  try {
    const input = bookingInputSchema.parse(request.body);
    const booking = await createBooking(request.auth!.userId, input);
    response.status(201).json({ data: { booking } });
  } catch (error) {
    next(error);
  }
});

bookingRouter.patch('/:bookingId/decision', async (request, response, next) => {
  try {
    const { decision } = decisionSchema.parse(request.body);
    const booking = await decideBooking(
      request.auth!.userId,
      parseBookingId(request.params['bookingId']!),
      decision,
    );
    response.json({ data: { booking } });
  } catch (error) {
    next(error);
  }
});

bookingRouter.post('/:bookingId/cancel', async (request, response, next) => {
  try {
    const booking = await cancelBooking(
      request.auth!.userId,
      parseBookingId(request.params['bookingId']!),
    );
    response.json({ data: { booking } });
  } catch (error) {
    next(error);
  }
});
