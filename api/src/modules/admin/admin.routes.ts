import { Router } from 'express';
import { z } from 'zod';
import { authenticate, requirePermission } from '../../middleware/authenticate.js';
import { reviewListing } from '../listings/listing.service.js';

export const adminRouter = Router();

const reviewSchema = z
  .object({
    decision: z.enum(['verified', 'rejected', 'changes_requested']),
    reason: z.string().trim().max(1000).optional(),
  })
  .superRefine((value, context) => {
    if (value.decision !== 'verified' && !value.reason) {
      context.addIssue({ code: 'custom', path: ['reason'], message: 'A review reason is required.' });
    }
  });

adminRouter.patch(
  '/listings/:listingId/review',
  authenticate,
  requirePermission('listings.review'),
  async (request, response, next) => {
    try {
      const { decision, reason } = reviewSchema.parse(request.body);
      await reviewListing(request.auth!.userId, request.params['listingId']!, decision, reason ?? null);
      response.status(204).end();
    } catch (error) {
      next(error);
    }
  },
);
