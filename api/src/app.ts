import path from 'node:path';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import express from 'express';
import helmet from 'helmet';
import { rateLimit } from 'express-rate-limit';
import { config } from './config.js';
import { pool } from './database/pool.js';
import { HttpError } from './errors/http-error.js';
import { errorHandler } from './middleware/error-handler.js';
import { requestContext } from './middleware/request-context.js';
import { authRouter } from './modules/auth/auth.routes.js';
import { listingRouter } from './modules/listings/listing.routes.js';
import { adminRouter } from './modules/admin/admin.routes.js';
import { marketplaceRouter } from './modules/marketplace/marketplace.routes.js';
import { bookingRouter } from './modules/bookings/booking.routes.js';
import { getApplicationOnline } from './modules/admin/admin-system.service.js';
import { enforceApplicationAvailability } from './middleware/application-availability.js';

export const app = express();
app.set('trust proxy', config.environment === 'production' ? 1 : false);
app.disable('x-powered-by');
app.use(requestContext);
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        'connect-src': ["'self'", 'https://photon.komoot.io', 'https://*.tile.openstreetmap.org'],
        'img-src': ["'self'", 'data:', 'https://*.tile.openstreetmap.org'],
      },
    },
  }),
);
app.use(
  cors((request, callback) => {
    const origin = request.get('origin');
    const sameOrigin = origin === `${request.protocol}://${request.get('host')}`;
    if (!origin || sameOrigin || config.frontendOrigins.includes(origin)) {
      callback(null, { origin: origin || false, credentials: true });
      return;
    }
    callback(new HttpError(403, 'ORIGIN_NOT_ALLOWED', 'This application origin is not allowed.'));
  }),
);
app.use(express.json({ limit: '64kb' }));
app.use(cookieParser());

app.get('/api/v1/health/live', (_request, response) => {
  response.json({ data: { status: 'ok' } });
});
app.get('/api/v1/health/ready', async (_request, response, next) => {
  try {
    await pool.execute('SELECT 1');
    response.json({ data: { status: 'ready' } });
  } catch (error) {
    next(error);
  }
});
app.get('/api/v1/system/status', async (_request, response, next) => {
  try {
    const online = await getApplicationOnline();
    response.json({ data: { online } });
  } catch (error) {
    next(error);
  }
});

app.use('/api/v1', enforceApplicationAvailability);

const demoAuthLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
});
app.use('/api/v1/auth/demo-session', demoAuthLimiter);
app.use('/api/v1/auth', authRouter);
app.use('/api/v1/marketplace', marketplaceRouter);
app.use('/api/v1/bookings', bookingRouter);
app.use('/api/v1/listings', listingRouter);
app.use('/api/v1/admin', adminRouter);

app.use('/api/v1', (_request, _response, next) => {
  next(new HttpError(404, 'NOT_FOUND', 'The requested API resource was not found.'));
});
if (config.environment === 'production') {
  app.use(express.static(config.frontendDirectory, { index: false }));
  app.get('*', (request, response, next) => {
    if (path.extname(request.path)) {
      next(new HttpError(404, 'NOT_FOUND', 'The requested resource was not found.'));
      return;
    }
    response.sendFile(path.join(config.frontendDirectory, 'index.html'), (error) => {
      if (error) next(error);
    });
  });
}
app.use((_request, _response, next) => {
  next(new HttpError(404, 'NOT_FOUND', 'The requested API resource was not found.'));
});
app.use(errorHandler);
