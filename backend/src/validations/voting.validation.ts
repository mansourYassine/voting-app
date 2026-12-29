import { z } from 'zod';

const positiveIntegerParam = z
    .string()
    .refine(
        (value) => /^[1-9]\d*$/.test(value) && Number.isSafeInteger(Number(value)),
        'Must be a positive integer'
    );

export const openTraineeParamsSchema = z.object({
    traineeId: positiveIntegerParam,
});
