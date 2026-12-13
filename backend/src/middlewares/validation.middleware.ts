import { type NextFunction, type Request, type Response } from 'express';
import { type ZodError, type ZodType } from 'zod';
import { BadRequestError } from '../errors/bad-request.error.js';

function formatIssues(error: ZodError): { field: string; message: string }[] {
    return error.issues.map((issue) => ({
        field: issue.path.join('.'),
        message: issue.message,
    }));
}

/**
 * Validates `req.body` against a Zod schema and replaces it with the parsed
 * output (trimmed strings, unknown keys stripped). Invalid input is forwarded
 * to the global error handler as a 400.
 */
export function validateBody(schema: ZodType) {
    return (req: Request, _res: Response, next: NextFunction): void => {
        const result = schema.safeParse(req.body);

        if (!result.success) {
            next(new BadRequestError('Validation failed', formatIssues(result.error)));
            return;
        }

        req.body = result.data;
        next();
    };
}

/**
 * Validates route params against a Zod schema. Invalid input is forwarded to
 * the global error handler as a 400.
 */
export function validateParams(schema: ZodType<Record<string, string>>) {
    return (req: Request, _res: Response, next: NextFunction): void => {
        const result = schema.safeParse(req.params);

        if (!result.success) {
            next(new BadRequestError('Validation failed', formatIssues(result.error)));
            return;
        }

        req.params = result.data;
        next();
    };
}
