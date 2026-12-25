import { randomUUID } from 'node:crypto';
import type { RequestHandler } from 'express';

export const requestContext: RequestHandler = (_request, response, next) => {
  response.locals['correlationId'] = randomUUID();
  response.setHeader('X-Correlation-Id', response.locals['correlationId']);
  next();
};
