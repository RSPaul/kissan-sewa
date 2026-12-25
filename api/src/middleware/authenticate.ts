import type { RequestHandler } from 'express';
import jwt from 'jsonwebtoken';
import { pool } from '../database/pool.js';
import { HttpError } from '../errors/http-error.js';
import { config } from '../config.js';

export const authenticate: RequestHandler = async (request, _response, next) => {
  const token = request.cookies['ks_session'];
  if (typeof token !== 'string') {
    next(new HttpError(401, 'AUTHENTICATION_REQUIRED', 'Sign in to continue.'));
    return;
  }

  let userId: string;
  try {
    const payload = jwt.verify(token, config.jwtSecret, {
      issuer: 'kissan-sewa-api',
      audience: 'kissan-sewa-web',
    });
    if (typeof payload === 'string' || typeof payload.sub !== 'string') {
      throw new HttpError(401, 'INVALID_SESSION', 'Your session is invalid. Sign in again.');
    }
    userId = payload.sub;
  } catch (error) {
    next(
      error instanceof HttpError
        ? error
        : new HttpError(401, 'INVALID_SESSION', 'Your session is invalid. Sign in again.'),
    );
    return;
  }

  try {
    const [rows] = await pool.execute<import('mysql2').RowDataPacket[]>(
      'SELECT id, account_status FROM users WHERE id = ? LIMIT 1',
      [userId],
    );
    const user = rows[0];
    if (!user || user['account_status'] !== 'active') {
      next(new HttpError(401, 'INVALID_SESSION', 'Your session is no longer active.'));
      return;
    }
    request.auth = { userId: String(user['id']) };
    next();
  } catch (error) {
    next(error);
  }
};

export function requirePermission(permissionCode: string): RequestHandler {
  return async (request, _response, next) => {
    const userId = request.auth?.userId;
    if (!userId) {
      next(new HttpError(401, 'AUTHENTICATION_REQUIRED', 'Sign in to continue.'));
      return;
    }
    try {
      const [rows] = await pool.execute<import('mysql2').RowDataPacket[]>(
        'SELECT 1 FROM user_permissions WHERE user_id = ? AND permission_code = ? LIMIT 1',
        [userId, permissionCode],
      );
      if (!rows.length) {
        next(new HttpError(403, 'PERMISSION_REQUIRED', 'You do not have permission to perform this action.'));
        return;
      }
      next();
    } catch (error) {
      next(error);
    }
  };
}
