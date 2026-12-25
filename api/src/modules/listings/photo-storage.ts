import { randomUUID } from 'node:crypto';
import { mkdir, readFile, rename, unlink } from 'node:fs/promises';
import path from 'node:path';
import multer from 'multer';
import type { RequestHandler } from 'express';
import { config } from '../../config.js';
import { HttpError } from '../../errors/http-error.js';

const photoDirectory = path.join(config.uploadDirectory, 'listings');
await mkdir(photoDirectory, { recursive: true });

export interface StoredPhoto {
  storageKey: string;
  contentType: 'image/jpeg' | 'image/png' | 'image/webp';
  fileSizeBytes: number;
}

const storage = multer.diskStorage({
  destination: photoDirectory,
  filename: (_request, _file, callback) => callback(null, `${randomUUID()}.upload`),
});

const photoUpload = multer({
  storage,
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

export const receivePhotos: RequestHandler = (request, response, next) => {
  photoUpload.array('photos', 3)(request, response, (error) => {
    if (error) {
      const files = Array.isArray(request.files) ? request.files : [];
      void removePhotos(files.map((file) => file.path)).catch((cleanupError) => {
        console.error('Unable to remove a rejected photo upload.', cleanupError);
      });
      next(error);
      return;
    }
    response.once('finish', () => {
      const files = Array.isArray(request.files) ? request.files : [];
      void removePhotos(files.map((file) => file.path)).catch((cleanupError) => {
        console.error('Unable to clean up a temporary photo upload.', cleanupError);
      });
    });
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

export async function promotePhotos(files: Express.Multer.File[]): Promise<StoredPhoto[]> {
  const promoted: StoredPhoto[] = [];
  try {
    for (const file of files) {
      const buffer = await readFile(file.path);
      const contentType = identifyImage(buffer);
      if (!contentType || contentType !== file.mimetype) {
        throw new HttpError(400, 'INVALID_PHOTO_CONTENT', 'One of the uploaded files is not a supported image.');
      }

      const extension = contentType === 'image/jpeg' ? 'jpg' : contentType === 'image/png' ? 'png' : 'webp';
      const storageKey = `${path.parse(file.filename).name}.${extension}`;
      await rename(file.path, path.join(photoDirectory, storageKey));
      promoted.push({ storageKey, contentType, fileSizeBytes: buffer.length });
    }
    return promoted;
  } catch (error) {
    await removePhotos(files.map((file) => file.path));
    await removePhotos(promoted.map((photo) => path.join(photoDirectory, photo.storageKey)));
    throw error;
  }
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
