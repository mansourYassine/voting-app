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

export async function createTrainee(input: CreateTraineeInput): Promise<Trainee> {
    try {
        const row = await insert(input);

        return mapTraineeRowToTrainee(row);
    } catch (error) {
        if (isDuplicateTraineeError(error)) {
            throw new DuplicateTraineeError();
        }

        throw error;
    }
}

export async function deleteTrainee(traineeId: number): Promise<void> {
    const deleted = await deleteById(traineeId);

    if (!deleted) {
        throw new NotFoundError('Trainee not found');
    }
}

export async function updateTrainee(
    traineeId: number,
    input: UpdateTraineeInput
): Promise<Trainee> {
    try {
        const row = await updateById(traineeId, input);

        if (!row) {
            throw new NotFoundError('Trainee not found');
        }

        return mapTraineeRowToTrainee(row);
    } catch (error) {
        if (isDuplicateTraineeError(error)) {
            throw new DuplicateTraineeError();
        }

        throw error;
    }
}
