import { type NextFunction, type Request, type Response } from 'express';
import { type ZodType } from 'zod';

/**
 * Validates `req.body` against a Zod schema and replaces it with the parsed
 * output (trimmed strings, unknown keys stripped). Responds with 400 when the
 * body is invalid.
 */
export function validateBody(schema: ZodType) {
    return (req: Request, res: Response, next: NextFunction): void => {
        const result = schema.safeParse(req.body);

        if (!result.success) {
            res.status(400).json({
                message: 'Validation failed',
                errors: result.error.issues.map((issue) => ({
                    field: issue.path.join('.'),
                    message: issue.message,
                })),
            });
            return;
        }

        req.body = result.data;
        next();
    };
}
