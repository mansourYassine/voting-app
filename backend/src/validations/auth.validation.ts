import { z } from 'zod';
import type { LoginInput } from '../types/committee.types.js';

export const loginSchema: z.ZodType<LoginInput> = z.object({
    username: z.string().trim().min(1, 'username is required!'),
    password: z.string().min(1, 'password is required!'),
});
