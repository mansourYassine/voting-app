import { z } from "zod";
import { type JudgeInput, type JudgeUpdateInput } from "../types/judge";

/**
 * Mirror of `backend/src/validations/committee.validation.ts`.
 * Keep both in sync: the API rejects anything that does not match these rules.
 */
const usernameSchema = z
    .string()
    .trim()
    .min(1, "Username is required")
    .max(50, "Username must be at most 50 characters");

const nameSchema = (label: string) =>
    z
        .string()
        .trim()
        .min(1, `${label} is required`)
        .max(80, `${label} must be at most 80 characters`);

// Passwords are not trimmed by the API either, so leading/trailing spaces count.
const passwordSchema = z
    .string()
    .min(8, "Password must be at least 8 characters")
    .max(128, "Password must be at most 128 characters");

export const createJudgeFormSchema: z.ZodType<JudgeInput> = z.object({
    username: usernameSchema,
    password: passwordSchema,
    firstName: nameSchema("First name"),
    lastName: nameSchema("Last name"),
});

/**
 * Same rules as the create form, but the password is optional: an empty field
 * means "keep the current password".
 */
export const updateJudgeFormSchema: z.ZodType<JudgeUpdateInput> = z.object({
    username: usernameSchema,
    firstName: nameSchema("First name"),
    lastName: nameSchema("Last name"),
    isActive: z.boolean(),
    password: z
        .union([z.literal(""), passwordSchema])
        .transform((value) => (value === "" ? undefined : value)),
});
