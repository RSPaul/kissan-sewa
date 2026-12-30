import { readFile, unlink } from 'node:fs/promises';
import path from 'node:path';
import multer from 'multer';
import type { RequestHandler } from 'express';
import { config } from '../../config.js';
import { HttpError } from '../../errors/http-error.js';

const photoDirectory = path.join(config.uploadDirectory, 'listings');

export interface StoredPhoto {
  base64Data: string;
  contentType: 'image/jpeg' | 'image/png' | 'image/webp';
  fileSizeBytes: number;
}

const photoUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024, files: 3, fields: 20, fieldSize: 64 * 1024 },
  fileFilter: (_request, file, callback) => {
    const accepted = ['image/jpeg', 'image/png', 'image/webp'].includes(file.mimetype);
    if (!accepted) {
      callback(new HttpError(400, 'UNSUPPORTED_PHOTO_TYPE', 'Use a JPEG, PNG, or WebP photo.'));
      return;
    }
    callback(null, true);
  },
});

export const receivePhotos: RequestHandler = (request, _response, next) => {
  photoUpload.array('photos', 3)(request, _response, (error) => {
    if (error) {
      next(error);
      return;
    }
    next();
  });
};

function identifyImage(buffer: Buffer): StoredPhoto['contentType'] | null {
  if (
    buffer.length >= 8 &&
    buffer.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))
  ) {
    return 'image/png';
  }
  if (buffer.length >= 3 && buffer[0] === 255 && buffer[1] === 216 && buffer[2] === 255) {
    return 'image/jpeg';
  }
  if (
    buffer.length >= 12 &&
    buffer.toString('ascii', 0, 4) === 'RIFF' &&
    buffer.toString('ascii', 8, 12) === 'WEBP'
  ) {
    return 'image/webp';
  }
  return null;
}

export function encodePhotos(files: Express.Multer.File[]): StoredPhoto[] {
  return files.map((file) => {
    const contentType = identifyImage(file.buffer);
    if (!contentType || contentType !== file.mimetype) {
      throw new HttpError(400, 'INVALID_PHOTO_CONTENT', 'One of the uploaded files is not a supported image.');
    }

    return {
      base64Data: file.buffer.toString('base64'),
      contentType,
      fileSizeBytes: file.buffer.length,
    };
  });
}

export async function removePhotos(paths: string[]): Promise<void> {
  await Promise.all(
    paths.map(async (filePath) => {
      try {
        await unlink(filePath);
      } catch (error) {
        if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error;
      }
    }),
  );
}

export function photoPath(storageKey: string): string {
  if (path.basename(storageKey) !== storageKey) {
    throw new HttpError(404, 'PHOTO_NOT_FOUND', 'The requested photo could not be found.');
  }
  return path.join(photoDirectory, storageKey);
}

export async function readLegacyPhoto(storageKey: string): Promise<Buffer> {
  return readFile(photoPath(storageKey));
}
