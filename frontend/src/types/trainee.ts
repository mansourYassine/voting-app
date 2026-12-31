/** API representation of a trainee (camelCase, matches the backend DTO). */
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

/** Text fields accepted when creating or replacing a trainee. */
export type TraineeInput = Pick<
    Trainee,
    "firstName" | "lastName" | "fieldOfStudy" | "pole" | "academicYear"
>;

/** Create/update payload; a photo makes the request multipart. */
export interface TraineePayload extends TraineeInput {
    photoFile?: File | null;
    removePhoto?: boolean;
}
