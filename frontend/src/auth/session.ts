/**
 * In-memory access token store. The refresh token lives in an httpOnly cookie,
 * so nothing sensitive is persisted to browser storage.
 */
let accessToken: string | null = null;

const sessionExpiredListeners = new Set<() => void>();

export function getAccessToken(): string | null {
    return accessToken;
}

export function setAccessToken(token: string | null): void {
    accessToken = token;
}

/**
 * Registers a callback invoked when refreshing fails and the session is gone.
 * Returns an unsubscribe function.
 */
export function onSessionExpired(listener: () => void): () => void {
    sessionExpiredListeners.add(listener);

    return () => {
        sessionExpiredListeners.delete(listener);
    };
}

export function notifySessionExpired(): void {
    accessToken = null;
    sessionExpiredListeners.forEach((listener) => listener());
}
