import { DuplicateTraineeError } from '../errors/duplicate-trainee.error.js';
import { NotFoundError } from '../errors/not-found.error.js';
import { mapTraineeRowToTrainee } from '../mappers/trainee.mapper.js';
import {
    deleteById,
    findAll,
    findById,
    insert,
    updateById,
} from '../repositories/trainee.repository.js';
import {
    type CreateTraineeInput,
    type Trainee,
    type UpdateTraineeInput,
} from '../types/trainee.types.js';
import { isDuplicateTraineeError } from '../utils/helpers.js';
import {
    deleteTraineePhoto,
    saveTraineePhoto,
    type UploadedPhoto,
} from '../utils/uploads.js';

export async function getAllTrainees(): Promise<Trainee[]> {
    const rows = await findAll();

    return rows.map(mapTraineeRowToTrainee);
}

export async function getTraineeById(traineeId: number): Promise<Trainee> {
    const row = await findById(traineeId);

    if (!row) {
        throw new NotFoundError('Trainee not found');
    }

    return mapTraineeRowToTrainee(row);
}

export async function createTrainee(
    input: CreateTraineeInput,
    photo?: UploadedPhoto
): Promise<Trainee> {
    const photoUrl = photo ? await saveTraineePhoto(photo) : null;

    try {
        const row = await insert(input, photoUrl);

        return mapTraineeRowToTrainee(row);
    } catch (error) {
        await deleteTraineePhoto(photoUrl);

        if (isDuplicateTraineeError(error)) {
            throw new DuplicateTraineeError();
        }

        throw error;
    }
}

export async function deleteTrainee(traineeId: number): Promise<void> {
    const existing = await findById(traineeId);

    if (!existing) {
        throw new NotFoundError('Trainee not found');
    }

    const deleted = await deleteById(traineeId);

    if (!deleted) {
        return;
    }

    await deleteTraineePhoto(existing.photo_url);
}

export async function updateTrainee(
    traineeId: number,
    input: UpdateTraineeInput,
    photo?: UploadedPhoto
): Promise<Trainee> {
    const existing = await findById(traineeId);

    if (!existing) {
        throw new NotFoundError('Trainee not found');
    }

    const savedPhotoUrl = photo ? await saveTraineePhoto(photo) : null;
    const nextPhotoUrl = savedPhotoUrl ?? (input.removePhoto ? null : existing.photo_url);
    const { removePhoto: _removePhoto, ...fields } = input;

    let row: Awaited<ReturnType<typeof updateById>>;

    try {
        row = await updateById(traineeId, fields, nextPhotoUrl);
    } catch (error) {
        await deleteTraineePhoto(savedPhotoUrl);

        if (isDuplicateTraineeError(error)) {
            throw new DuplicateTraineeError();
        }

        throw error;
    }

    if (!row) {
        await deleteTraineePhoto(savedPhotoUrl);
        throw new NotFoundError('Trainee not found');
    }

    if (existing.photo_url && existing.photo_url !== nextPhotoUrl) {
        await deleteTraineePhoto(existing.photo_url);
    }

    return mapTraineeRowToTrainee(row);
}
