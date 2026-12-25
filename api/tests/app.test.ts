import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { app } from '../src/app.js';

describe('API application', () => {
  it('returns a live health response with a correlation id', async () => {
    const response = await request(app).get('/api/v1/health/live');

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ data: { status: 'ok' } });
    expect(response.headers['x-correlation-id']).toBeTruthy();
  });

  it('rejects unauthenticated listing access', async () => {
    const response = await request(app).get('/api/v1/listings/mine');

    expect(response.status).toBe(401);
    expect(response.body.error.code).toBe('AUTHENTICATION_REQUIRED');
  });

  it('validates demo phone input before touching the database', async () => {
    const response = await request(app)
      .post('/api/v1/auth/demo-session')
      .send({ phoneNumber: '123' });

    expect(response.status).toBe(400);
    expect(response.body.error.code).toBe('VALIDATION_ERROR');
  });
});
