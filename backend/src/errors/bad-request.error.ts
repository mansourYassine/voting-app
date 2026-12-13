import { HttpError } from './http.error.js';

export class BadRequestError extends HttpError {
    constructor(message = 'Bad request', details?: unknown) {
        super(400, message, details);
    }
}
