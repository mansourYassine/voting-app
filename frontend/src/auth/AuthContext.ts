import { createContext } from "react";
import { type AuthUser, type LoginInput } from "../types/auth";

export type AuthStatus = "loading" | "authenticated" | "anonymous";

export interface AuthContextValue {
    status: AuthStatus;
    user: AuthUser | null;
    /** True after an active session could not be refreshed. */
    sessionExpired: boolean;
    login: (input: LoginInput) => Promise<AuthUser>;
    logout: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextValue | null>(null);
