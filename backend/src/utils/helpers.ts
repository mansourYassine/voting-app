import {
    COMPETITIONS_SINGLE_ACTIVE_CONSTRAINT,
    DUPLICATE_TRAINEE_CONSTRAINT,
    FOREIGN_KEY_VIOLATION,
    UNIQUE_VIOLATION,
    USERS_USERNAME_CONSTRAINT,
    VOTES_COMMITTEE_FK,
} from '../constants.js';

export function isUniqueViolationFor(error: unknown, constraint: string): boolean {
    return (
        typeof error === 'object' &&
        error !== null &&
        'code' in error &&
        error.code === UNIQUE_VIOLATION &&
        'constraint' in error &&
        error.constraint === constraint
    );
}

export function isForeignKeyViolationFor(error: unknown, constraint: string): boolean {
    return (
        typeof error === 'object' &&
        error !== null &&
        'code' in error &&
        error.code === FOREIGN_KEY_VIOLATION &&
        'constraint' in error &&
        error.constraint === constraint
    );
}

export function isDuplicateTraineeError(error: unknown): boolean {
    return isUniqueViolationFor(error, DUPLICATE_TRAINEE_CONSTRAINT);
}

export function isDuplicateUsernameError(error: unknown): boolean {
    return isUniqueViolationFor(error, USERS_USERNAME_CONSTRAINT);
}

export function isCommitteeInUseError(error: unknown): boolean {
    return isForeignKeyViolationFor(error, VOTES_COMMITTEE_FK);
}

export function isActiveCompetitionConflictError(error: unknown): boolean {
    return isUniqueViolationFor(error, COMPETITIONS_SINGLE_ACTIVE_CONSTRAINT);
}
