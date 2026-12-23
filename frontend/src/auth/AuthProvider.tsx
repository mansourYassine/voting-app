import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import {
    getCurrentUser,
    login as loginRequest,
    logout as logoutRequest,
    refreshAccessToken,
} from "../api";
import { type AuthUser, type LoginInput } from "../types/auth";
import { AuthContext, type AuthContextValue, type AuthStatus } from "./AuthContext";
import { onSessionExpired, setAccessToken } from "./session";

interface AuthProviderProps {
    children: ReactNode;
}

export default function AuthProvider({ children }: AuthProviderProps) {
    const [status, setStatus] = useState<AuthStatus>("loading");
    const [user, setUser] = useState<AuthUser | null>(null);
    const [sessionExpired, setSessionExpired] = useState(false);

    useEffect(() => {
        const unsubscribe = onSessionExpired(() => {
            setUser(null);
            setStatus("anonymous");
            setSessionExpired(true);
        });

        return unsubscribe;
    }, []);

    useEffect(() => {
        const controller = new AbortController();
        let cancelled = false;

        async function restore() {
            try {
                await refreshAccessToken();

                if (cancelled) {
                    return;
                }

                const currentUser = await getCurrentUser(controller.signal);

                if (cancelled) {
                    return;
                }

                setUser(currentUser);
                setStatus("authenticated");
                setSessionExpired(false);
            } catch {
                if (cancelled) {
                    return;
                }

                setAccessToken(null);
                setUser(null);
                setStatus("anonymous");
            }
        }

        void restore();

        return () => {
            cancelled = true;
            controller.abort();
        };
    }, []);

    const login = useCallback(async (input: LoginInput): Promise<AuthUser> => {
        const { accessToken } = await loginRequest(input);

        setAccessToken(accessToken);

        try {
            const currentUser = await getCurrentUser();

            setUser(currentUser);
            setStatus("authenticated");
            setSessionExpired(false);

            return currentUser;
        } catch (error: unknown) {
            setAccessToken(null);
            throw error;
        }
    }, []);

    const logout = useCallback(async (): Promise<void> => {
        try {
            await logoutRequest();
        } catch {
            // Still clear the local session when the API cannot be reached.
        } finally {
            setAccessToken(null);
            setUser(null);
            setStatus("anonymous");
            setSessionExpired(false);
        }
    }, []);

    const value = useMemo<AuthContextValue>(
        () => ({ status, user, sessionExpired, login, logout }),
        [status, user, sessionExpired, login, logout]
    );

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
