import { beforeEach, describe, expect, it, vi } from 'vitest';

const execute = vi.hoisted(() => vi.fn());

vi.mock('../src/database/pool.js', () => ({
  pool: { execute },
  inTransaction: vi.fn(),
}));

import {
  getMarketplacePhoto,
  listOwnerListings,
} from '../src/modules/listings/listing.service.js';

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

  it('uses numeric LIMIT and OFFSET literals for owner listing queries', async () => {
    execute.mockResolvedValue([[], []]);

    await expect(listOwnerListings('owner-id', 50, 0)).resolves.toEqual([]);

    expect(execute).toHaveBeenCalledWith(
      expect.stringContaining('LIMIT 50 OFFSET 0'),
      ['owner-id'],
    );
  });
});
