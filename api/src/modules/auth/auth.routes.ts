import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { config } from '../../config.js';
import { HttpError } from '../../errors/http-error.js';
import { authenticate } from '../../middleware/authenticate.js';
import {
  getOrCreateDemoUser,
  getUser,
  updateUserName,
  updateUserProfile,
} from './auth.service.js';

export const authRouter = Router();
const sessionCookie = 'ks_session';
const sessionMaxAgeMs = 12 * 60 * 60 * 1000;

const demoSessionSchema = z.object({
  phoneNumber: z.string().regex(/^\d{10}$/),
});

const profileSchema = z.object({
  fullName: z.string().trim().min(1).max(80),
  village: z.string().trim().min(1).max(120),
  preferredLanguage: z.enum(['pa', 'hi', 'en']),
});

const userNameSchema = z.object({
  fullName: z.string().trim().min(1).max(80),
});

const profileLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  standardHeaders: true,
  legacyHeaders: false,
});

authRouter.post('/demo-session', async (request, response, next) => {
  if (!config.demoAuthEnabled || config.environment === 'production') {
    next(new HttpError(404, 'DEMO_AUTH_DISABLED', 'Demo sign-in is disabled.'));
    return;
  }

  try {
    const { phoneNumber } = demoSessionSchema.parse(request.body);
    const user = await getOrCreateDemoUser(phoneNumber);
    const token = jwt.sign({}, config.jwtSecret, {
      subject: user.id,
      issuer: 'kissan-sewa-api',
      audience: 'kissan-sewa-web',
      expiresIn: '12h',
    });
    response.cookie(sessionCookie, token, {
      httpOnly: true,
      secure: false,
      sameSite: 'lax',
      path: '/api/v1',
      maxAge: sessionMaxAgeMs,
    });
    response.status(200).json({ data: { user } });
  } catch (error) {
    next(error);
  }
});

authRouter.get('/me', authenticate, async (request, response, next) => {
  try {
    const user = await getUser(request.auth!.userId);
    response.json({ data: { user } });
  } catch (error) {
    next(error);
  }
});

authRouter.patch('/me', authenticate, profileLimiter, async (request, response, next) => {
  try {
    const profile = profileSchema.parse(request.body);
    const user = await updateUserProfile(request.auth!.userId, profile);
    response.json({ data: { user } });
  } catch (error) {
    next(error);
  }
});

authRouter.patch('/me/name', authenticate, profileLimiter, async (request, response, next) => {
  try {
    const { fullName } = userNameSchema.parse(request.body);
    const user = await updateUserName(request.auth!.userId, fullName);
    response.json({ data: { user } });
  } catch (error) {
    next(error);
  }
});

authRouter.post('/logout', (_request, response) => {
  response.clearCookie(sessionCookie, {
    httpOnly: true,
    secure: config.environment === 'production',
    sameSite: 'lax',
    path: '/api/v1',
  });
  response.status(204).end();
});
