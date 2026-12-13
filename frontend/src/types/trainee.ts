/** API representation of a trainee (camelCase, matches the backend DTO). */
export interface Trainee {
    id: number;
    firstName: string;
    lastName: string;
    fieldOfStudy: string;
    pole: string;
    academicYear: string;
    createdAt: string;
}

/** Payload accepted when creating or replacing a trainee. */
export type TraineeInput = Pick<
    Trainee,
    "firstName" | "lastName" | "fieldOfStudy" | "pole" | "academicYear"
>;
