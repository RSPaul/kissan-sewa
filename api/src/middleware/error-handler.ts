import type { ErrorRequestHandler } from 'express';
import { MulterError } from 'multer';
import { ZodError } from 'zod';
import { HttpError } from '../errors/http-error.js';

export const errorHandler: ErrorRequestHandler = (error, _request, response, _next) => {
  const correlationId = response.locals['correlationId'] as string | undefined;
  if (error instanceof HttpError) {
    response.status(error.status).json({
      error: { code: error.code, message: error.message, correlationId },
    });
    return;
  }
  if (error instanceof ZodError) {
    response.status(400).json({
      error: { code: 'VALIDATION_ERROR', message: 'One or more fields are invalid.', correlationId },
    });
    return;
  }
  if (error instanceof MulterError) {
    const status = error.code === 'LIMIT_FILE_SIZE' || error.code === 'LIMIT_FILE_COUNT' ? 413 : 400;
    response.status(status).json({
      error: { code: error.code, message: 'The uploaded photos could not be accepted.', correlationId },
    });
    return;
  }

  console.error('Unhandled API request error.', { correlationId, error });
  response.status(500).json({
    error: { code: 'INTERNAL_ERROR', message: 'An unexpected server error occurred.', correlationId },
  });
};
