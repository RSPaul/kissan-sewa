import { Router } from 'express';
import { z } from 'zod';
import { HttpError } from '../../errors/http-error.js';
import { authenticate } from '../../middleware/authenticate.js';
import { receivePhotos } from './photo-storage.js';
import {
  deleteOwnerPhoto,
  deleteOwnerListing,
  getOwnerListing,
  getOwnerPhoto,
  listOwnerListings,
  saveOwnerListing,
  submitOwnerListing,
  updateOwnerListingLocation,
} from './listing.service.js';

export const listingRouter = Router();
listingRouter.use(authenticate);

const booleanField = z.enum(['true', 'false']).transform((value) => value === 'true');
const optionalDecimal = z
  .string()
  .regex(/^(?:\d+(?:\.\d{1,2})?)?$/)
  .transform((value) => (value ? Number(value) : null))
  .refine((value) => value === null || (Number.isFinite(value) && value > 0));
const numericField = z
  .string()
  .regex(/^\d+(?:\.\d{1,2})?$/)
  .transform(Number)
  .pipe(z.number().positive());
const coordinateField = (minimum: number, maximum: number) =>
  z
    .string()
    .regex(/^(?:-?\d+(?:\.\d{1,7})?)?$/)
    .transform((value) => (value ? Number(value) : null))
    .refine((value) => value === null || (value >= minimum && value <= maximum));
const coordinateSchema = z.object({
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
});

const listingFormSchema = z.object({
  equipmentType: z.string().trim().min(1).max(100),
  equipmentName: z.string().trim().min(1).max(120),
  brandModel: z.string().trim().max(160),
  year: z.string().regex(/^\d{0,4}$/).transform((value) => (value ? Number(value) : null)),
  horsepower: optionalDecimal,
  description: z.string().trim().max(4000).transform((value) => value || null),
  availabilityNote: z.string().trim().max(255).transform((value) => value || null),
  village: z.string().trim().min(1).max(120),
  latitude: coordinateField(-90, 90),
  longitude: coordinateField(-180, 180),
  hourlyRate: numericField,
  minimumHours: numericField,
  withDriver: booleanField,
  selfDrive: booleanField,
  delivery: booleanField,
  pickup: booleanField,
});

const paginationSchema = z.object({
  limit: z.coerce.number().int().min(1).max(100).default(50),
  offset: z.coerce.number().int().min(0).max(100000).default(0),
});

function uploadedFiles(request: Express.Request): Express.Multer.File[] {
  return Array.isArray(request.files) ? request.files : [];
}

listingRouter.get('/mine', async (request, response, next) => {
  try {
    const pagination = paginationSchema.parse(request.query);
    const listings = await listOwnerListings(request.auth!.userId, pagination.limit, pagination.offset);
    response.json({ data: { listings, limit: pagination.limit, offset: pagination.offset } });
  } catch (error) {
    next(error);
  }
});

listingRouter.post('/', receivePhotos, async (request, response, next) => {
  try {
    const input = listingFormSchema.parse(request.body);
    const listing = await saveOwnerListing(request.auth!.userId, input, uploadedFiles(request));
    response.status(201).json({ data: { listing } });
  } catch (error) {
    next(error);
  }
});

listingRouter.put('/:listingId/location', async (request, response, next) => {
  try {
    const coordinates = coordinateSchema.parse(request.body);
    const listing = await updateOwnerListingLocation(
      request.auth!.userId,
      request.params['listingId']!,
      coordinates.latitude,
      coordinates.longitude,
    );
    response.json({ data: { listing } });
  } catch (error) {
    next(error);
  }
});

listingRouter.get('/:listingId/photos/:photoId', async (request, response, next) => {
  try {
    const photo = await getOwnerPhoto(request.auth!.userId, request.params['listingId']!, request.params['photoId']!);
    response.type(photo.contentType).setHeader('Cache-Control', 'private, no-store');
    response.sendFile(photo.path, (error) => {
      if (error) next(error);
    });
  } catch (error) {
    next(error);
  }
});

listingRouter.delete('/:listingId/photos/:photoId', async (request, response, next) => {
  try {
    await deleteOwnerPhoto(
      request.auth!.userId,
      request.params['listingId']!,
      request.params['photoId']!,
    );
    response.status(204).end();
  } catch (error) {
    next(error);
  }
});

listingRouter.get('/:listingId', async (request, response, next) => {
  try {
    const listing = await getOwnerListing(request.auth!.userId, request.params['listingId']!);
    response.json({ data: { listing } });
  } catch (error) {
    next(error);
  }
});

listingRouter.patch('/:listingId', receivePhotos, async (request, response, next) => {
  try {
    const input = listingFormSchema.parse(request.body);
    const listing = await saveOwnerListing(
      request.auth!.userId,
      input,
      uploadedFiles(request),
      request.params['listingId']!,
    );
    response.json({ data: { listing } });
  } catch (error) {
    next(error);
  }
});

listingRouter.post('/:listingId/submit', async (request, response, next) => {
  try {
    const listing = await submitOwnerListing(request.auth!.userId, request.params['listingId']!);
    response.json({ data: { listing } });
  } catch (error) {
    next(error);
  }
});

listingRouter.delete('/:listingId', async (request, response, next) => {
  try {
    await deleteOwnerListing(request.auth!.userId, request.params['listingId']!);
    response.status(204).end();
  } catch (error) {
    next(error);
  }
});

listingRouter.use((_request, _response, next) => {
  next(new HttpError(404, 'LISTING_ROUTE_NOT_FOUND', 'The requested listing resource was not found.'));
});
