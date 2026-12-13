/** A validation message tied to a request body field, as returned by the API. */
export interface FieldError {
    field: string;
    message: string;
}
