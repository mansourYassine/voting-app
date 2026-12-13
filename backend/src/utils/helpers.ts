import { DUPLICATE_TRAINEE_CONSTRAINT, UNIQUE_VIOLATION } from "../constants.js";

export function isDuplicateTraineeError(error: unknown): boolean {
    return (
        typeof error === 'object' &&
        error !== null &&
        'code' in error &&
        error.code === UNIQUE_VIOLATION &&
        'constraint' in error &&
        error.constraint === DUPLICATE_TRAINEE_CONSTRAINT
    );
}