import { type CommitteeRole } from './committee.types.js';

/** Shape of a `users` row including the password hash, used only for authentication. */
export interface UserRow {
    id: string;
    username: string;
    password_hash: string;
    first_name: string;
    last_name: string;
    role: CommitteeRole;
    is_active: boolean;
}

export interface AuthTokens {
    accessToken: string;
    refreshToken: string;
}
