import { z } from "zod";
import { type Criterion } from "../types/voting";

/** Form values for the voting form, keyed by `voteFieldName(criterionId)`. */
export type VoteFormValues = Record<string, string>;

export function voteFieldName(criterionId: number): string {
    return `criterion-${criterionId}`;
}

/**
 * Mirror of the API's vote validation: every criterion must be scored with a
 * whole number from 0 to 20.
 */
export function createVoteFormSchema(
    criteria: Criterion[]
): z.ZodType<VoteFormValues> {
    const shape: Record<string, z.ZodType<string>> = {};

    for (const criterion of criteria) {
        shape[voteFieldName(criterion.id)] = z
            .string()
            .trim()
            .min(1, "Enter a score from 0 to 20")
            .refine((value) => /^\d+$/.test(value), {
                message: "Use a whole number from 0 to 20",
            })
            .refine(
                (value) => {
                    const points = Number(value);
                    return Number.isInteger(points) && points >= 0 && points <= 20;
                },
                { message: "Score must be between 0 and 20" }
            );
    }

    return z.object(shape);
}
