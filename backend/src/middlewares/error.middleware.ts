import { type NextFunction, type Request, type Response } from 'express';
import multer from 'multer';
import { HttpError } from '../errors/http.error.js';

/**
 * Single place that turns errors into HTTP responses. Registered after all
 * routes in `index.ts`; Express 5 forwards rejected async handlers here.
 */
export function errorHandler(
    error: unknown,
    _req: Request,
    res: Response,
    next: NextFunction
): void {
    if (res.headersSent) {
        next(error);
        return;
    }

    if (error instanceof HttpError) {
        if (error.details === undefined) {
            res.status(error.statusCode).json({ message: error.message });
        } else {
            res.status(error.statusCode).json({
                message: error.message,
                errors: error.details,
            });
        }

        return;
    }

    if (error instanceof multer.MulterError) {
        if (error.code === 'LIMIT_FILE_SIZE') {
            res.status(413).json({ message: 'Photo must be 5 MB or smaller' });
            return;
        }

        res.status(400).json({ message: 'Invalid photo upload' });
        return;
    }

    // Errors from Express middleware (e.g. malformed JSON from body-parser)
    // expose an HTTP status but are not HttpError instances.
    const clientErrorStatus = getClientErrorStatus(error);

    if (clientErrorStatus !== null) {
        res.status(clientErrorStatus).json({ message: 'Invalid request' });
        return;
    }

    console.error('Unhandled error:', error);
    res.status(500).json({ message: 'Internal server error' });
}

function getClientErrorStatus(error: unknown): number | null {
    if (typeof error !== 'object' || error === null || !('status' in error)) {
        return null;
    }

    const status = error.status;

    return typeof status === 'number' && status >= 400 && status < 500
        ? status
        : null;
}
