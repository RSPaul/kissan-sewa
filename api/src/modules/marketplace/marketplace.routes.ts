import { Router } from 'express';
import { z } from 'zod';
import { getMarketplacePhoto, listMarketplaceListings } from '../listings/listing.service.js';

export const marketplaceRouter = Router();

const paginationSchema = z.object({
  limit: z.coerce.number().int().min(1).max(100).default(100),
  offset: z.coerce.number().int().min(0).max(100000).default(0),
});

marketplaceRouter.get('/listings', async (request, response, next) => {
  try {
    const pagination = paginationSchema.parse(request.query);
    const listings = await listMarketplaceListings(pagination.limit, pagination.offset);
    response.json({ data: { listings, limit: pagination.limit, offset: pagination.offset } });
  } catch (error) {
    next(error);
  }
});

marketplaceRouter.get('/listings/:listingId/photos/:photoId', async (request, response, next) => {
  try {
    const photo = await getMarketplacePhoto(request.params['listingId']!, request.params['photoId']!);
    response.type(photo.contentType).setHeader('Cache-Control', 'public, max-age=3600');
    response.sendFile(photo.path, (error) => {
      if (error) next(error);
    });
  } catch (error) {
    next(error);
  }
});
