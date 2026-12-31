import { type Trainee, type TraineeRow } from '../types/trainee.types.js';

export function mapTraineeRowToTrainee(row: TraineeRow): Trainee {
    return {
        id: Number(row.id),
        firstName: row.first_name,
        lastName: row.last_name,
        fieldOfStudy: row.field_of_study,
        pole: row.pole,
        academicYear: row.academic_year,
        photoUrl: row.photo_url,
        createdAt: row.created_at.toISOString(),
    };
}
