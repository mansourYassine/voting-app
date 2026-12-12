import { mapTraineeRowToTrainee } from '../mappers/trainee.mapper.js';
import { findAll, findById } from '../repositories/trainee.repository.js';
import { type Trainee } from '../types/trainee.types.js';

export async function getAllTrainees(): Promise<Trainee[]> {
    const rows = await findAll();

    return rows.map(mapTraineeRowToTrainee);
}

export async function getTraineeById(traineeId: number): Promise<Trainee | null> {
    const row = await findById(traineeId);

    return row ? mapTraineeRowToTrainee(row) : null;
}
