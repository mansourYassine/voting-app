import { HttpError } from './http.error.js';

export class ConflictError extends HttpError {
    constructor(message = 'Conflict') {
        super(409, message);
    }
}
