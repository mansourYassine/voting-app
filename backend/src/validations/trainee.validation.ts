import { z } from 'zod';
import {
    type CreateTraineeInput,
    type UpdateTraineeInput,
} from '../types/trainee.types.js';

export const createTraineeSchema: z.ZodType<CreateTraineeInput> = z.object({
    firstName: z
        .string()
        .trim()
        .min(1, 'First name is required')
        .max(80, 'First name must be at most 80 characters'),
    lastName: z
        .string()
        .trim()
        .min(1, 'Last name is required')
        .max(80, 'Last name must be at most 80 characters'),
    fieldOfStudy: z
        .string()
        .trim()
        .min(1, 'Field of study is required')
        .max(100, 'Field of study must be at most 100 characters'),
    pole: z
        .string()
        .trim()
        .min(1, 'Pole is required')
        .max(100, 'Pole must be at most 100 characters'),
    academicYear: z
        .string()
        .trim()
        .min(1, 'Academic year is required')
        .max(30, 'Academic year must be at most 30 characters'),
});

/** A PUT replaces every field, so it uses the same validation as creation. */
export const updateTraineeSchema: z.ZodType<UpdateTraineeInput> = createTraineeSchema;

export const traineeIdParamsSchema = z.object({
    id: z
        .string()
        .refine(
            (value) => /^[1-9]\d*$/.test(value) && Number.isSafeInteger(Number(value)),
            'Trainee id must be a positive integer'
        ),
});
