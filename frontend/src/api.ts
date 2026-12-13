import { type FieldError } from "./types/api";
import {
    type Judge,
    type JudgeInput,
    type JudgeUpdateInput,
} from "./types/judge";
import { type Trainee, type TraineeInput } from "./types/trainee";

/** Every request goes through here, which is where auth headers will be added. */
const API_BASE_URL = (import.meta.env.VITE_API_URL ?? "http://localhost:3000/api").replace(
    /\/$/,
    ""
);

interface ErrorPayload {
    message?: unknown;
    errors?: unknown;
}

/**
 * Error thrown for any failed request. `fieldErrors` carries the per-field
 * validation messages returned by the API so forms can show them inline.
 */
export class ApiError extends Error {
    readonly status: number;
    readonly fieldErrors: FieldError[];

    constructor(status: number, message: string, fieldErrors: FieldError[] = []) {
        super(message);
        this.name = "ApiError";
        this.status = status;
        this.fieldErrors = fieldErrors;
    }
}

function isFieldError(value: unknown): value is FieldError {
    return (
        typeof value === "object" &&
        value !== null &&
        "field" in value &&
        "message" in value &&
        typeof value.field === "string" &&
        typeof value.message === "string"
    );
}

function isAbortError(error: unknown): boolean {
    return error instanceof DOMException && error.name === "AbortError";
}

async function toApiError(response: Response): Promise<ApiError> {
    let payload: ErrorPayload = {};

    try {
        payload = (await response.json()) as ErrorPayload;
    } catch {
        // The response had no JSON body; fall back to the status code.
    }

    const message =
        typeof payload.message === "string"
            ? payload.message
            : `Request failed with status ${response.status}`;
    const fieldErrors = Array.isArray(payload.errors)
        ? payload.errors.filter(isFieldError)
        : [];

    return new ApiError(response.status, message, fieldErrors);
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
    const headers = new Headers(init.headers);

    if (init.body !== undefined && !headers.has("Content-Type")) {
        headers.set("Content-Type", "application/json");
    }

    let response: Response;

    try {
        response = await fetch(`${API_BASE_URL}${path}`, {
            ...init,
            headers,
            credentials: "include",
        });
    } catch (error) {
        if (isAbortError(error)) {
            throw error;
        }

        throw new ApiError(0, "Cannot reach the server. Check that the API is running.");
    }

    if (!response.ok) {
        throw await toApiError(response);
    }

    if (response.status === 204) {
        return undefined as T;
    }

    return (await response.json()) as T;
}

/* -- Trainees -- */

export function listTrainees(signal?: AbortSignal): Promise<Trainee[]> {
    return request<Trainee[]>("/trainee", { signal });
}

export function getTrainee(traineeId: number, signal?: AbortSignal): Promise<Trainee> {
    return request<Trainee>(`/trainee/${traineeId}`, { signal });
}

export function createTrainee(input: TraineeInput): Promise<Trainee> {
    return request<Trainee>("/trainee", {
        method: "POST",
        body: JSON.stringify(input),
    });
}

export function updateTrainee(traineeId: number, input: TraineeInput): Promise<Trainee> {
    return request<Trainee>(`/trainee/${traineeId}`, {
        method: "PUT",
        body: JSON.stringify(input),
    });
}

export function deleteTrainee(traineeId: number): Promise<void> {
    return request<void>(`/trainee/${traineeId}`, { method: "DELETE" });
}

/* -- Judges -- */

/** The API calls these accounts "committee", but the UI names them judges. */
export function listJudges(signal?: AbortSignal): Promise<Judge[]> {
    return request<Judge[]>("/committee", { signal });
}

export function getJudge(judgeId: number, signal?: AbortSignal): Promise<Judge> {
    return request<Judge>(`/committee/${judgeId}`, { signal });
}

export function createJudge(input: JudgeInput): Promise<Judge> {
    return request<Judge>("/committee", {
        method: "POST",
        body: JSON.stringify(input),
    });
}

export function updateJudge(
    judgeId: number,
    input: JudgeUpdateInput
): Promise<Judge> {
    return request<Judge>(`/committee/${judgeId}`, {
        method: "PUT",
        body: JSON.stringify(input),
    });
}

export function deleteJudge(judgeId: number): Promise<void> {
    return request<void>(`/committee/${judgeId}`, { method: "DELETE" });
}
