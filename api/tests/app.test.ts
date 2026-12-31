import request from 'supertest';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const applicationOnline = vi.hoisted(() => vi.fn(async () => true));
const marketplaceListings = vi.hoisted(() =>
  vi.fn(async () => [] as Array<Record<string, unknown>>),
);

vi.mock('../src/modules/admin/admin-system.service.js', async (importOriginal) => {
  const original =
    await importOriginal<typeof import('../src/modules/admin/admin-system.service.js')>();
  return { ...original, getApplicationOnline: applicationOnline };
});

vi.mock('../src/modules/listings/listing.service.js', async (importOriginal) => {
  const original =
    await importOriginal<typeof import('../src/modules/listings/listing.service.js')>();
  return { ...original, listMarketplaceListings: marketplaceListings };
});

import { app } from '../src/app.js';

describe('API application', () => {
  beforeEach(() => {
    applicationOnline.mockResolvedValue(true);
    marketplaceListings.mockResolvedValue([]);
  });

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

  it('serves approved marketplace listings without requiring a session', async () => {
    const listing = {
      id: 'listing-id',
      status: 'verified',
      latitude: 30.9,
      longitude: 76.8,
      photos: [],
    };
    marketplaceListings.mockResolvedValue([listing]);

    const response = await request(app).get('/api/v1/marketplace/listings');

    expect(response.status).toBe(200);
    expect(response.body.data.listings).toEqual([listing]);
    expect(marketplaceListings).toHaveBeenCalledWith(100, 0);
  });

  it('returns a JSON 404 for an unknown API route', async () => {
    const response = await request(app).get('/api/v1/not-a-route');

    expect(response.status).toBe(404);
    expect(response.body.error.code).toBe('NOT_FOUND');
  });

  it('requires an owner session to update a listing map location', async () => {
    const response = await request(app)
      .put('/api/v1/listings/listing-id/location')
      .send({ latitude: 30.9, longitude: 76.8 });

    expect(response.status).toBe(401);
    expect(response.body.error.code).toBe('AUTHENTICATION_REQUIRED');
  });

  it('requires a signed-in user for renter and owner booking routes', async () => {
    const mine = await request(app).get('/api/v1/bookings/mine');
    const owner = await request(app).get('/api/v1/bookings/owner');
    const create = await request(app).post('/api/v1/bookings').send({});

    expect(mine.status).toBe(401);
    expect(mine.body.error.code).toBe('AUTHENTICATION_REQUIRED');
    expect(owner.status).toBe(401);
    expect(owner.body.error.code).toBe('AUTHENTICATION_REQUIRED');
    expect(create.status).toBe(401);
    expect(create.body.error.code).toBe('AUTHENTICATION_REQUIRED');
  });

  it('requires a signed-in user to access the renter and owner booking endpoints', async () => {
    const mineResponse = await request(app).get('/api/v1/bookings/mine');
    const ownerResponse = await request(app).get('/api/v1/bookings/owner');
    const createResponse = await request(app).post('/api/v1/bookings').send({});

    expect(mineResponse.status).toBe(401);
    expect(mineResponse.body.error.code).toBe('AUTHENTICATION_REQUIRED');
    expect(ownerResponse.status).toBe(401);
    expect(ownerResponse.body.error.code).toBe('AUTHENTICATION_REQUIRED');
    expect(createResponse.status).toBe(401);
    expect(createResponse.body.error.code).toBe('AUTHENTICATION_REQUIRED');
  });

  it('requires an authenticated user to update their name', async () => {
    const response = await request(app)
      .patch('/api/v1/auth/me/name')
      .send({ fullName: 'Aman Singh' });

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

  it('requires an authenticated administrator to view pending listings', async () => {
    const response = await request(app).get('/api/v1/admin/listings/pending');

    expect(response.status).toBe(401);
    expect(response.body.error.code).toBe('AUTHENTICATION_REQUIRED');
  });

  it('requires an authenticated administrator to view approved listings', async () => {
    const response = await request(app).get('/api/v1/admin/listings/approved');

    expect(response.status).toBe(401);
    expect(response.body.error.code).toBe('AUTHENTICATION_REQUIRED');
  });

  it('requires an authenticated administrator to view users and settings', async () => {
    const usersResponse = await request(app).get('/api/v1/admin/users');
    const settingsResponse = await request(app).get('/api/v1/admin/settings');

    expect(usersResponse.status).toBe(401);
    expect(usersResponse.body.error.code).toBe('AUTHENTICATION_REQUIRED');
    expect(settingsResponse.status).toBe(401);
    expect(settingsResponse.body.error.code).toBe('AUTHENTICATION_REQUIRED');
  });

  it('blocks public API requests while offline and leaves admin access available', async () => {
    applicationOnline.mockResolvedValue(false);

    const publicResponse = await request(app).get('/api/v1/marketplace/listings');
    const adminLoginResponse = await request(app)
      .post('/api/v1/admin/auth/login')
      .send({});
    const logoutResponse = await request(app).post('/api/v1/auth/logout');

    expect(publicResponse.status).toBe(503);
    expect(publicResponse.body.error.code).toBe('APPLICATION_OFFLINE');
    expect(adminLoginResponse.status).toBe(400);
    expect(adminLoginResponse.body.error.code).toBe('VALIDATION_ERROR');
    expect(logoutResponse.status).toBe(204);
  });

  it('does not expose administrator photo files without a session', async () => {
    const response = await request(app).get(
      '/api/v1/admin/listings/listing-id/photos/photo-id',
    );

    expect(response.status).toBe(401);
    expect(response.body.error.code).toBe('AUTHENTICATION_REQUIRED');
  });

  it('validates administrator credentials before accessing account storage', async () => {
    const response = await request(app)
      .post('/api/v1/admin/auth/login')
      .send({ email: 'not-an-email', password: '' });

    expect(response.status).toBe(400);
    expect(response.body.error.code).toBe('VALIDATION_ERROR');
  });
});
