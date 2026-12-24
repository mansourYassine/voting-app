import { type Committee, type CommitteeRow } from './committee.types.js';

/** Shape of a `users` row including the password hash, used only for authentication. */
export interface UserRow extends CommitteeRow {
    password_hash: string;
}

export interface AuthTokens {
    accessToken: string;
    refreshToken: string;
}

declare global {
    namespace Express {
        interface Request {
            user?: Committee;
        }
    }
}
