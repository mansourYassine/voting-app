import { z } from "zod";
import { type LoginInput } from "../types/auth";

/**
 * Mirror of `backend/src/validations/auth.validation.ts`.
 * Keep both in sync: the API rejects anything that does not match these rules.
 */
export const loginFormSchema: z.ZodType<LoginInput> = z.object({
    username: z.string().trim().min(1, "Username is required"),
    password: z.string().min(1, "Password is required"),
});
