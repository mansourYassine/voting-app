/**
 * Base class for errors that map directly to an HTTP response.
 * Anything that is not an `HttpError` is treated as an unexpected error (500).
 */
export class HttpError extends Error {
    constructor(
        public readonly statusCode: number,
        message: string,
        public readonly details?: unknown
    ) {
        super(message);
        this.name = new.target.name;
    }
}
