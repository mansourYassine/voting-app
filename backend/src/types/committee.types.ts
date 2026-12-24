export type CommitteeRole = 'ADMIN' | 'COMMITTEE';

/** Shape of a `users` row for a committee member, without the password hash. */
export interface CommitteeRow {
    id: string;
    username: string;
    first_name: string;
    last_name: string;
    role: CommitteeRole;
    is_active: boolean;
    created_at: Date;
}

/** API representation of a committee member (camelCase). */
export interface Committee {
    id: number;
    username: string;
    firstName: string;
    lastName: string;
    role: CommitteeRole;
    isActive: boolean;
    createdAt: string;
}

export interface CreateCommitteeInput {
    username: string;
    password: string;
    firstName: string;
    lastName: string;
}

/** PUT replaces every field except the password, which is optional. */
export interface UpdateCommitteeInput {
    username: string;
    firstName: string;
    lastName: string;
    isActive: boolean;
    password?: string;
}

export interface LoginInput {
    username: string;
    password: string;
}