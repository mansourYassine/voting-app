import { z } from "zod";
import { type TraineeInput } from "../types/trainee";

/**
 * Mirror of `backend/src/validations/trainee.validation.ts`.
 * Keep both in sync: the API rejects anything that does not match these rules.
 */
export const traineeFormSchema: z.ZodType<TraineeInput> = z.object({
    firstName: z
        .string()
        .trim()
        .min(1, "First name is required")
        .max(80, "First name must be at most 80 characters"),
    lastName: z
        .string()
        .trim()
        .min(1, "Last name is required")
        .max(80, "Last name must be at most 80 characters"),
    fieldOfStudy: z
        .string()
        .trim()
        .min(1, "Field of study is required")
        .max(100, "Field of study must be at most 100 characters"),
    pole: z
        .string()
        .trim()
        .min(1, "Pole is required")
        .max(100, "Pole must be at most 100 characters"),
    academicYear: z
        .string()
        .trim()
        .min(1, "Academic year is required")
        .max(30, "Academic year must be at most 30 characters"),
});
