import { z } from 'zod';
import {
    type CreateCommitteeInput,
    type UpdateCommitteeInput,
} from '../types/committee.types.js';

const usernameSchema = z
    .string()
    .trim()
    .min(1, 'Username is required')
    .max(50, 'Username must be at most 50 characters');

const nameSchema = (label: string) =>
    z
        .string()
        .trim()
        .min(1, `${label} is required`)
        .max(80, `${label} must be at most 80 characters`);

const passwordSchema = z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .max(128, 'Password must be at most 128 characters');

export const createCommitteeSchema: z.ZodType<CreateCommitteeInput> = z.object({
    username: usernameSchema,
    password: passwordSchema,
    firstName: nameSchema('First name'),
    lastName: nameSchema('Last name'),
});

export const updateCommitteeSchema: z.ZodType<UpdateCommitteeInput> = z.object({
    username: usernameSchema,
    firstName: nameSchema('First name'),
    lastName: nameSchema('Last name'),
    isActive: z.boolean(),
    password: passwordSchema.optional(),
});

export const committeeIdParamsSchema = z.object({
    id: z
        .string()
        .refine(
            (value) => /^[1-9]\d*$/.test(value) && Number.isSafeInteger(Number(value)),
            'Committee id must be a positive integer'
        ),
});
