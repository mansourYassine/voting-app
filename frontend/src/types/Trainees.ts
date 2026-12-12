export const ACADEMIC_YEAR_OPTIONS = ['1st Year', '2nd Year', '3rd Year'] as const;

export const POLE_OPTIONS = [
    'Industry',
    'Digital & Artificial Intelligence',
    'Agriculture',
    'Management & Commerce',
    'Tourism, Hospitality & Catering',
    'Personal and Community Services',
    'Arts and Graphic Industries',
    'Handicrafts',
    'Agro-industry',
] as const;

export interface Trainee {
    id: string;
    first_name: string;
    last_name: string;
    field_of_study: string | null;
    pole: string | null;
    academic_year: string | null;
}

export type TraineeInput = Omit<Trainee, "id">;