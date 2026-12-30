import type { RequestHandler } from 'express';
import { HttpError } from '../errors/http-error.js';
import { getApplicationOnline } from '../modules/admin/admin-system.service.js';

export const enforceApplicationAvailability: RequestHandler = async (request, _response, next) => {
  if (
    request.path === '/auth/logout' ||
    request.path === '/admin' ||
    request.path.startsWith('/admin/')
  ) {
    next();
    return;
  }

  try {
    if (!(await getApplicationOnline())) {
      next(new HttpError(503, 'APPLICATION_OFFLINE', 'The application is temporarily unavailable.'));
      return;
    }
    next();
  } catch (error) {
    next(error);
  }
};
