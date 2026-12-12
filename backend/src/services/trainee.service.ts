import { mapTraineeRowToTrainee } from '../mappers/trainee.mapper.js';
import { DuplicateTraineeError } from '../errors/duplicate-trainee.error.js';
import { deleteById, findAll, findById, insert, updateById } from '../repositories/trainee.repository.js';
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

export async function getTraineeById(traineeId: number): Promise<Trainee | null> {
    const row = await findById(traineeId);

    return row ? mapTraineeRowToTrainee(row) : null;
}

export async function createTrainee(input: CreateTraineeInput): Promise<Trainee> {
    try {
        const row = await insert(input);

        return mapTraineeRowToTrainee(row);
    } catch (error) {
        console.log(error);
        if (isDuplicateTraineeError(error)) {
            throw new DuplicateTraineeError();
        }

        throw error;
    }
}

export async function deleteTrainee(traineeId: number): Promise<boolean> {
    return deleteById(traineeId);
}

export async function updateTrainee(
    traineeId: number,
    input: UpdateTraineeInput
): Promise<Trainee | null> {
    try {
        const row = await updateById(traineeId, input);

        return row ? mapTraineeRowToTrainee(row) : null;
    } catch (error) {
        if (isDuplicateTraineeError(error)) {
            throw new DuplicateTraineeError();
        }

        throw error;
    }
}
