import { ApiError } from "../api";

/**
 * Some API errors only carry a message (e.g. "Username already exists").
 * Rethrows them as a field error so forms show the message on the field the
 * user can fix instead of a generic banner.
 */
export function withFieldError(
    error: unknown,
    field: string,
    status: number
): never {
    if (
        error instanceof ApiError &&
        error.status === status &&
        error.fieldErrors.length === 0
    ) {
        throw new ApiError(error.status, error.message, [
            { field, message: error.message },
        ]);
    }

    throw error;
}
