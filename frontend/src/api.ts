import {
    getAccessToken,
    notifySessionExpired,
    setAccessToken,
} from "./auth/session";
import { type AuthResponse, type AuthUser, type LoginInput } from "./types/auth";
import { API_BASE_URL, SERVER_BASE_URL } from "./config";
import { type FieldError } from "./types/api";
import {
    type Judge,
    type JudgeInput,
    type JudgeUpdateInput,
} from "./types/judge";
import { type Trainee, type TraineePayload } from "./types/trainee";
import {
    type AdminCompetitionState,
    type CommitteeCompetitionState,
    type CompetitionVotingState,
    type IdleVotingState,
    type SaveRankingInput,
    type SubmitVoteInput,
} from "./types/voting";


const AUTH_BASE_URL = SERVER_BASE_URL;

function resolveRequestUrl(path: string): string {
    return path.startsWith("/auth/")
        ? `${AUTH_BASE_URL}${path}`
        : `${API_BASE_URL}${path}`;
}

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

async function sendRequest<T>(path: string, init: RequestInit): Promise<T> {
    let response: Response;

    try {
        response = await fetch(resolveRequestUrl(path), {
            ...init,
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

const NO_TOKEN_PATHS = new Set(["/auth/login", "/auth/refresh", "/auth/logout"]);
const NO_REFRESH_PATHS = new Set(["/auth/login", "/auth/refresh", "/auth/logout"]);

let refreshPromise: Promise<string> | null = null;

async function performRefresh(): Promise<string> {
    try {
        const response = await sendRequest<AuthResponse>("/auth/refresh", {
            method: "POST",
        });

        setAccessToken(response.accessToken);
        return response.accessToken;
    } catch (error: unknown) {
        if (getAccessToken() !== null) {
            notifySessionExpired();
        } else {
            setAccessToken(null);
        }

        throw error;
    } finally {
        refreshPromise = null;
    }
}

/** Obtains a fresh access token using the refresh cookie, if it is still valid. */
export function refreshAccessToken(): Promise<string> {
    if (!refreshPromise) {
        refreshPromise = performRefresh();
    }

    return refreshPromise;
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
    const headers = buildHeaders(path, init, getAccessToken());

    try {
        return await sendRequest<T>(path, { ...init, headers });
    } catch (error: unknown) {
        if (
            error instanceof ApiError &&
            error.status === 401 &&
            !NO_REFRESH_PATHS.has(path)
        ) {
            const accessToken = await refreshAccessToken();
            const retryHeaders = buildHeaders(path, init, accessToken);

            return sendRequest<T>(path, { ...init, headers: retryHeaders });
        }

        throw error;
    }
}

function buildHeaders(
    path: string,
    init: RequestInit,
    accessToken: string | null
): Headers {
    const headers = new Headers(init.headers);

    if (
        init.body !== undefined &&
        !(init.body instanceof FormData) &&
        !headers.has("Content-Type")
    ) {
        headers.set("Content-Type", "application/json");
    }

    if (accessToken && !NO_TOKEN_PATHS.has(path)) {
        headers.set("Authorization", `Bearer ${accessToken}`);
    }

    return headers;
}

/* -- Auth -- */

export function login(input: LoginInput): Promise<AuthResponse> {
    return request<AuthResponse>("/auth/login", {
        method: "POST",
        body: JSON.stringify(input),
    });
}

export async function logout(): Promise<void> {
    await request<void>("/auth/logout", { method: "POST" });
}

export function getCurrentUser(signal?: AbortSignal): Promise<AuthUser> {
    return request<AuthUser>("/auth/me", { signal });
}

/* -- Trainees -- */

export function listTrainees(signal?: AbortSignal): Promise<Trainee[]> {
    return request<Trainee[]>("/trainee", { signal });
}

export function getTrainee(traineeId: number, signal?: AbortSignal): Promise<Trainee> {
    return request<Trainee>(`/trainee/${traineeId}`, { signal });
}

export function createTrainee(input: TraineePayload): Promise<Trainee> {
    return request<Trainee>("/trainee", {
        method: "POST",
        body: traineeBody(input),
    });
}

export function updateTrainee(
    traineeId: number,
    input: TraineePayload
): Promise<Trainee> {
    return request<Trainee>(`/trainee/${traineeId}`, {
        method: "PUT",
        body: traineeBody(input),
    });
}

function traineeBody(input: TraineePayload): FormData | string {
    const { photoFile, removePhoto, ...fields } = input;

    if (!photoFile && !removePhoto) {
        return JSON.stringify(fields);
    }

    const body = new FormData();

    for (const [key, value] of Object.entries(fields)) {
        body.append(key, value);
    }

    if (photoFile) {
        body.append("photo", photoFile);
    }

    if (removePhoto) {
        body.append("removePhoto", "true");
    }

    return body;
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

/* -- Live competition -- */

export function getVotingState(
    signal?: AbortSignal
): Promise<CompetitionVotingState> {
    return request<CompetitionVotingState>("/voting/state", { signal });
}

export function startCompetition(): Promise<AdminCompetitionState> {
    return request<AdminCompetitionState>("/voting/start", { method: "POST" });
}

export function stopCompetition(): Promise<IdleVotingState> {
    return request<IdleVotingState>("/voting/stop", { method: "POST" });
}

export function openTrainee(
    traineeId: number
): Promise<AdminCompetitionState> {
    return request<AdminCompetitionState>(
        `/voting/trainees/${traineeId}/open`,
        { method: "POST" }
    );
}

export function submitCurrentVote(
    input: SubmitVoteInput
): Promise<AdminCompetitionState | CommitteeCompetitionState> {
    return request<AdminCompetitionState | CommitteeCompetitionState>(
        "/voting/votes/current",
        {
            method: "PUT",
            body: JSON.stringify(input),
        }
    );
}

export function revealScores(): Promise<AdminCompetitionState> {
    return request<AdminCompetitionState>("/voting/reveal-scores", {
        method: "POST",
    });
}

export function revealTotal(): Promise<AdminCompetitionState> {
    return request<AdminCompetitionState>("/voting/reveal-total", {
        method: "POST",
    });
}

export function nextTrainee(): Promise<AdminCompetitionState> {
    return request<AdminCompetitionState>("/voting/next-trainee", {
        method: "POST",
    });
}

export function startDeliberation(): Promise<AdminCompetitionState> {
    return request<AdminCompetitionState>("/voting/deliberation", {
        method: "POST",
    });
}

export function saveRanking(
    input: SaveRankingInput
): Promise<AdminCompetitionState> {
    return request<AdminCompetitionState>("/voting/ranking", {
        method: "PUT",
        body: JSON.stringify(input),
    });
}

export function publishRanking(): Promise<AdminCompetitionState> {
    return request<AdminCompetitionState>("/voting/publish-ranking", {
        method: "POST",
    });
}

export function endCompetition(): Promise<IdleVotingState> {
    return request<IdleVotingState>("/voting/end", { method: "POST" });
}
