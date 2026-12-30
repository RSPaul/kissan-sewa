import { beforeEach, describe, expect, it, vi } from 'vitest';

const execute = vi.hoisted(() => vi.fn());

vi.mock('../src/database/pool.js', () => ({
  pool: { execute },
  inTransaction: vi.fn(),
}));

import { getMarketplacePhoto } from '../src/modules/listings/listing.service.js';

describe('marketplace photo retrieval', () => {
  beforeEach(() => {
    execute.mockReset();
  });

  it('decodes the database Base64 payload into the original image bytes', async () => {
    const data = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10, 1, 2, 3]);
    execute.mockResolvedValue([
      [{ storage_key: null, image_base64: data.toString('base64'), content_type: 'image/png' }],
      [],
    ]);

    await expect(getMarketplacePhoto('listing-id', 'photo-id')).resolves.toEqual({
      data,
      contentType: 'image/png',
    });
  });
});
