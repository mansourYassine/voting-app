import { pool } from '../db.js';
import {
    type CreateTraineeInput,
    type TraineeRow,
    type UpdateTraineeInput,
} from '../types/trainee.types.js';

const TRAINEE_COLUMNS =
    'id, first_name, last_name, field_of_study, pole, academic_year, photo_url, created_at';

export async function findAll(): Promise<TraineeRow[]> {
    const result = await pool.query<TraineeRow>(
        `SELECT ${TRAINEE_COLUMNS}
        FROM trainees
        ORDER BY last_name, first_name`
    );

    return result.rows;
}

export async function findById(traineeId: number): Promise<TraineeRow | undefined> {
    const result = await pool.query<TraineeRow>(
        `SELECT ${TRAINEE_COLUMNS}
        FROM trainees
        WHERE id = $1`,
        [traineeId]
    );

    return result.rows[0];
}

export async function insert(
    input: CreateTraineeInput,
    photoUrl: string | null
): Promise<TraineeRow> {
    const result = await pool.query<TraineeRow>(
        `INSERT INTO trainees (first_name, last_name, field_of_study, pole, academic_year, photo_url)
        VALUES ($1, $2, $3, $4, $5, $6)
        RETURNING ${TRAINEE_COLUMNS}`,
        [
            input.firstName,
            input.lastName,
            input.fieldOfStudy,
            input.pole,
            input.academicYear,
            photoUrl,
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
    input: UpdateTraineeInput,
    photoUrl: string | null
): Promise<TraineeRow | undefined> {
    const result = await pool.query<TraineeRow>(
        `UPDATE trainees
         SET first_name = $1,
             last_name = $2,
             field_of_study = $3,
             pole = $4,
             academic_year = $5,
             photo_url = $6
         WHERE id = $7
         RETURNING ${TRAINEE_COLUMNS}`,
        [
            input.firstName,
            input.lastName,
            input.fieldOfStudy,
            input.pole,
            input.academicYear,
            photoUrl,
            traineeId,
        ]
    );

    return result.rows[0];
}
