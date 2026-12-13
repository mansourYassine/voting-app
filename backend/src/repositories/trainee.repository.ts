import { pool } from '../db.js';
import {
    type CreateTraineeInput,
    type TraineeRow,
    type UpdateTraineeInput,
} from '../types/trainee.types.js';

export async function findAll(): Promise<TraineeRow[]> {
    const result = await pool.query<TraineeRow>(
        `SELECT id, first_name, last_name, field_of_study, pole, academic_year, created_at
        FROM trainees
        ORDER BY last_name, first_name`
    );

    return result.rows;
}

export async function findById(traineeId: number): Promise<TraineeRow | undefined> {
    const result = await pool.query<TraineeRow>(
        `SELECT id, first_name, last_name, field_of_study, pole, academic_year, created_at
        FROM trainees
        WHERE id = $1`,
        [traineeId]
    );

    return result.rows[0];
}

export async function insert(input: CreateTraineeInput): Promise<TraineeRow> {
    const result = await pool.query<TraineeRow>(
        `INSERT INTO trainees (first_name, last_name, field_of_study, pole, academic_year)
        VALUES ($1, $2, $3, $4, $5)
        RETURNING id, first_name, last_name, field_of_study, pole, academic_year, created_at`,
        [
            input.firstName,
            input.lastName,
            input.fieldOfStudy,
            input.pole,
            input.academicYear,
        ]
    );

    return result.rows[0];
}

export async function deleteById(traineeId: number): Promise<boolean> {
    const result = await pool.query(
        `DELETE FROM trainees
         WHERE id = $1`,
        [traineeId]
    );

    return (result.rowCount ?? 0) > 0;
}

export async function updateById(
    traineeId: number,
    input: UpdateTraineeInput
): Promise<TraineeRow | undefined> {
    const result = await pool.query<TraineeRow>(
        `UPDATE trainees
         SET first_name = $1,
             last_name = $2,
             field_of_study = $3,
             pole = $4,
             academic_year = $5
         WHERE id = $6
         RETURNING id, first_name, last_name, field_of_study, pole, academic_year, created_at`,
        [
            input.firstName,
            input.lastName,
            input.fieldOfStudy,
            input.pole,
            input.academicYear,
            traineeId,
        ]
    );

    return result.rows[0];
}
