/**
 * API representation of a judge (the backend calls them committee members).
 * A judge is a teacher scoring speeches; the admin is one too.
 */
export type JudgeRole = "ADMIN" | "COMMITTEE";

export interface Judge {
    id: number;
    username: string;
    firstName: string;
    lastName: string;
    role: JudgeRole;
    isActive: boolean;
    createdAt: string;
}

/** Payload accepted when creating a judge. The role is always COMMITTEE. */
export interface JudgeInput {
    username: string;
    password: string;
    firstName: string;
    lastName: string;
}

/** PUT replaces every field; the password is optional and stays unchanged when omitted. */
export interface JudgeUpdateInput {
    username: string;
    firstName: string;
    lastName: string;
    isActive: boolean;
    password?: string;
}
