import { pool } from '../db.js';
import { type TraineeRow } from '../types/trainee.types.js';

export async function findAll(): Promise<TraineeRow[]> {
    const result = await pool.query<TraineeRow>(
        `SELECT id, first_name, last_name, field_of_study, pole, academic_year, created_at
        FROM trainees`
    );

    return result.rows;
}
