import { Router } from 'express';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { rateLimit } from 'express-rate-limit';
import { config } from '../../config.js';
import { HttpError } from '../../errors/http-error.js';
import { authenticate, requirePermission } from '../../middleware/authenticate.js';
import {
  getAdminListingPhoto,
  listApprovedListings,
  listPendingReviewListings,
  reviewListing,
} from '../listings/listing.service.js';
import { authenticateAdmin } from './admin-auth.service.js';
import {
  getApplicationOnline,
  listAdminUsers,
  listEquipmentTypeCommissions,
  updateApplicationOnline,
  updateEquipmentTypeCommission,
} from './admin-system.service.js';

export const adminRouter = Router();
const sessionCookie = 'ks_session';
const sessionMaxAgeMs = 12 * 60 * 60 * 1000;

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

const adminLoginSchema = z.object({
  email: z.string().trim().email().max(254).transform((value) => value.toLowerCase()),
  password: z.string().min(1).max(128),
});

const paginationSchema = z.object({
  limit: z.coerce.number().int().min(1).max(100).default(50),
  offset: z.coerce.number().int().min(0).max(100000).default(0),
});

const commissionSchema = z.object({
  equipmentType: z.string().trim().min(1).max(100),
  percentage: z.number().finite().min(0).max(100),
});

const applicationAvailabilitySchema = z.object({
  online: z.boolean(),
});

const adminLoginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: true,
  legacyHeaders: false,
});

adminRouter.post('/auth/login', adminLoginLimiter, async (request, response, next) => {
  if (!config.admin) {
    next(new HttpError(503, 'ADMIN_LOGIN_NOT_CONFIGURED', 'Administrator sign-in is not configured.'));
    return;
  }

  try {
    const { email, password } = adminLoginSchema.parse(request.body);
    const userId = await authenticateAdmin(email, password);
    const token = jwt.sign({}, config.jwtSecret, {
      subject: userId,
      issuer: 'kissan-sewa-api',
      audience: 'kissan-sewa-web',
      expiresIn: '12h',
    });
    response.cookie(sessionCookie, token, {
      httpOnly: true,
      secure: config.environment === 'production',
      sameSite: 'lax',
      path: '/api/v1',
      maxAge: sessionMaxAgeMs,
    });
    response.status(200).json({ data: { admin: { email } } });
  } catch (error) {
    next(error);
  }
});

adminRouter.get(
  '/users',
  authenticate,
  requirePermission('users.view'),
  async (request, response, next) => {
    try {
      const { limit, offset } = paginationSchema.parse(request.query);
      const users = await listAdminUsers(limit, offset);
      response.json({ data: { users, limit, offset } });
    } catch (error) {
      next(error);
    }
  },
);

adminRouter.get(
  '/settings',
  authenticate,
  requirePermission('settings.manage'),
  async (_request, response, next) => {
    try {
      const [online, commissions] = await Promise.all([
        getApplicationOnline(),
        listEquipmentTypeCommissions(),
      ]);
      response.json({ data: { online, commissions } });
    } catch (error) {
      next(error);
    }
  },
);

adminRouter.put(
  '/settings/application',
  authenticate,
  requirePermission('settings.manage'),
  async (request, response, next) => {
    try {
      const { online } = applicationAvailabilitySchema.parse(request.body);
      await updateApplicationOnline(request.auth!.userId, online);
      response.status(204).end();
    } catch (error) {
      next(error);
    }
  },
);

adminRouter.put(
  '/settings/commissions',
  authenticate,
  requirePermission('settings.manage'),
  async (request, response, next) => {
    try {
      const { equipmentType, percentage } = commissionSchema.parse(request.body);
      await updateEquipmentTypeCommission(request.auth!.userId, equipmentType, percentage);
      response.status(204).end();
    } catch (error) {
      next(error);
    }
  },
);

adminRouter.get(
  '/listings/pending',
  authenticate,
  requirePermission('listings.review'),
  async (request, response, next) => {
    try {
      const { limit, offset } = paginationSchema.parse(request.query);
      const listings = await listPendingReviewListings(limit, offset);
      response.json({ data: { listings, limit, offset } });
    } catch (error) {
      next(error);
    }
  },
);

adminRouter.get(
  '/listings/approved',
  authenticate,
  requirePermission('listings.review'),
  async (request, response, next) => {
    try {
      const { limit, offset } = paginationSchema.parse(request.query);
      const listings = await listApprovedListings(limit, offset);
      response.json({ data: { listings, limit, offset } });
    } catch (error) {
      next(error);
    }
  },
);

adminRouter.get(
  '/listings/:listingId/photos/:photoId',
  authenticate,
  requirePermission('listings.review'),
  async (request, response, next) => {
    try {
      const photo = await getAdminListingPhoto(
        request.params['listingId']!,
        request.params['photoId']!,
      );
      response.type(photo.contentType).setHeader('Cache-Control', 'private, no-store');
      response.sendFile(photo.path, (error) => {
        if (error) next(error);
      });
    } catch (error) {
      next(error);
    }
  },
);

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
