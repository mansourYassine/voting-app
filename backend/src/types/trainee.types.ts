/**
 * Shape of a row as returned by the `trainees` table (snake_case).
 * `pg` returns BIGINT (int8) columns as strings and TIMESTAMPTZ as `Date`.
 */
export interface TraineeRow {
    id: string;
    first_name: string;
    last_name: string;
    field_of_study: string;
    pole: string;
    academic_year: string;
    photo_url: string | null;
    created_at: Date;
}

/** API representation of a trainee (camelCase). */
export interface Trainee {
    id: number;
    firstName: string;
    lastName: string;
    fieldOfStudy: string;
    pole: string;
    academicYear: string;
    photoUrl: string | null;
    createdAt: string;
}

/** Validated body accepted when creating a trainee. */
export interface CreateTraineeInput {
    firstName: string;
    lastName: string;
    fieldOfStudy: string;
    pole: string;
    academicYear: string;
}

/** PUT replaces every field; `removePhoto` clears the photo when no new file is sent. */
export type UpdateTraineeInput = CreateTraineeInput & {
    removePhoto?: boolean;
};
