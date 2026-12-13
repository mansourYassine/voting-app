import { HttpError } from './http.error.js';

export class DuplicateTraineeError extends HttpError {
    constructor() {
        super(409, 'A trainee with the same data already exists');
    }
}
