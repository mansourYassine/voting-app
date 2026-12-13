export interface Trainee {
    id: string;
    first_name: string;
    last_name: string;
    field_of_study: string | null;
    pole: string | null;
    academic_year: string | null;
}

export type TraineeInput = Omit<Trainee, "id">;