import { describe, expect, it } from 'vitest';
import { encodePhotos } from '../src/modules/listings/photo-storage.js';

function uploadedPng(content = Buffer.from('payload')): Express.Multer.File {
  const buffer = Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), content]);
  return {
    fieldname: 'photos',
    originalname: 'equipment.png',
    encoding: '7bit',
    mimetype: 'image/png',
    size: buffer.length,
    destination: '',
    filename: '',
    path: '',
    buffer,
  };
}

describe('photo storage', () => {
  it('encodes validated uploads as base64 while preserving content metadata', () => {
    const file = uploadedPng();

    expect(encodePhotos([file])).toEqual([
      {
        base64Data: file.buffer.toString('base64'),
        contentType: 'image/png',
        fileSizeBytes: file.buffer.length,
      },
    ]);
  });

  it('rejects uploads whose content signature does not match the declared type', () => {
    const file = uploadedPng();
    file.mimetype = 'image/jpeg';

    expect(() => encodePhotos([file])).toThrow('not a supported image');
  });
});
