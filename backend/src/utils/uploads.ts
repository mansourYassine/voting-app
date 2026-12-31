import { randomUUID } from 'node:crypto';
import { mkdir, unlink, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import multer from 'multer';
import { BadRequestError } from '../errors/bad-request.error.js';

export interface UploadedPhoto {
    buffer: Buffer;
    mimetype: string;
}

/** Host `backend/uploads`, bind-mounted into the backend container. */
export const UPLOADS_ROOT = fileURLToPath(new URL('../../uploads', import.meta.url));
export const TRAINEE_PHOTOS_DIR = path.join(UPLOADS_ROOT, 'trainees');
export const TRAINEE_PHOTO_URL_PREFIX = '/uploads/trainees/';
export const MAX_PHOTO_BYTES = 5 * 1024 * 1024;

const EXTENSION_BY_MIME: Record<string, string> = {
    'image/jpeg': '.jpg',
    'image/png': '.png',
    'image/webp': '.webp',
};

/** Parses the optional multipart `photo` field; JSON requests pass through untouched. */
export const traineePhotoUpload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: MAX_PHOTO_BYTES, files: 1 },
    fileFilter: (_req, file, callback) => {
        if (file.mimetype in EXTENSION_BY_MIME) {
            callback(null, true);
            return;
        }

        callback(new BadRequestError('Photo must be a JPEG, PNG, or WebP image'));
    },
}).single('photo');

/** Writes an uploaded photo under a generated name and returns its public URL path. */
export async function saveTraineePhoto(photo: UploadedPhoto): Promise<string> {
    const extension = EXTENSION_BY_MIME[photo.mimetype];

    if (!extension) {
        throw new BadRequestError('Photo must be a JPEG, PNG, or WebP image');
    }

    const filename = `${randomUUID()}${extension}`;

    await mkdir(TRAINEE_PHOTOS_DIR, { recursive: true });
    await writeFile(path.join(TRAINEE_PHOTOS_DIR, filename), photo.buffer);

    return `${TRAINEE_PHOTO_URL_PREFIX}${filename}`;
}

/** Removes a previously stored trainee photo; missing or foreign URLs are ignored. */
export async function deleteTraineePhoto(photoUrl: string | null | undefined): Promise<void> {
    if (!photoUrl || !photoUrl.startsWith(TRAINEE_PHOTO_URL_PREFIX)) {
        return;
    }

    const filename = path.posix.basename(photoUrl);

    if (!filename || filename === '.' || filename === '..') {
        return;
    }

    try {
        await unlink(path.join(TRAINEE_PHOTOS_DIR, filename));
    } catch (error) {
        if (!isMissingFileError(error)) {
            throw error;
        }
    }
}

function isMissingFileError(error: unknown): boolean {
    return (
        typeof error === 'object' &&
        error !== null &&
        'code' in error &&
        error.code === 'ENOENT'
    );
}
