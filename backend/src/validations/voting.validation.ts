import { z } from 'zod';
import {
    type SaveRankingInput,
    type SubmitVoteInput,
} from '../types/voting.types.js';

const positiveIntegerParam = z
    .string()
    .refine(
        (value) => /^[1-9]\d*$/.test(value) && Number.isSafeInteger(Number(value)),
        'Must be a positive integer'
    );

export const openTraineeParamsSchema = z.object({
    traineeId: positiveIntegerParam,
});

const criterionScoreSchema = z.object({
    criterionId: z.number().int().positive(),
    points: z.number().int().min(0).max(20),
});

export const submitVoteSchema: z.ZodType<SubmitVoteInput> = z.object({
    scores: z
        .array(criterionScoreSchema)
        .min(1)
        .refine(
            (scores) =>
                new Set(scores.map((score) => score.criterionId)).size ===
                scores.length,
            { message: 'Duplicate criterion IDs are not allowed' }
        ),
});

export const saveRankingSchema: z.ZodType<SaveRankingInput> = z.object({
    traineeIds: z
        .array(z.number().int().positive())
        .min(1)
        .refine(
            (ids) => new Set(ids).size === ids.length,
            { message: 'Duplicate trainee IDs are not allowed' }
        ),
});
