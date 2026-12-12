import { mapTraineeRowToTrainee } from '../mappers/trainee.mapper.js';
import { findAll } from '../repositories/trainee.repository.js';
import { type Trainee } from '../types/trainee.types.js';

export async function getAllTrainees(): Promise<Trainee[]> {
    const rows = await findAll();

    return rows.map(mapTraineeRowToTrainee);
}
