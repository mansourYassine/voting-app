import { type Judge } from "./judge";

/** Credentials accepted by `POST /auth/login`. */
export interface LoginInput {
    username: string;
    password: string;
}

/** Response shape of `POST /auth/login` and `POST /auth/refresh`. */
export interface AuthResponse {
    accessToken: string;
}

/**
 * Profile returned by `GET /auth/me`. Matches the committee DTO, which uses
 * the same shape as a judge.
 */
export type AuthUser = Judge;
