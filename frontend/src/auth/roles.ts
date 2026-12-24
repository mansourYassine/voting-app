import { type AuthUser } from "../types/auth";

/** Landing route for a signed-in user, based on their role. */
export function roleHomePath(role: AuthUser["role"]): string {
    return role === "ADMIN" ? "/admin/trainees" : "/committee";
}
