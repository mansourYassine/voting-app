import { mapTraineeRowToTrainee } from '../mappers/trainee.mapper.js';
import { DuplicateTraineeError } from '../errors/duplicate-trainee.error.js';
import { findAll, findById, insert } from '../repositories/trainee.repository.js';
import { type CreateTraineeInput, type Trainee } from '../types/trainee.types.js';

const UNIQUE_VIOLATION = '23505';
const DUPLICATE_TRAINEE_CONSTRAINT = 'trainees_unique_data';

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

function isDuplicateTraineeError(error: unknown): boolean {
    return (
        typeof error === 'object' &&
        error !== null &&
        'code' in error &&
        error.code === UNIQUE_VIOLATION &&
        'constraint' in error &&
        error.constraint === DUPLICATE_TRAINEE_CONSTRAINT
    );
}
