const DEFAULT_SERVER_URL = "http://localhost:3000";

/** Root of the backend server, used for auth routes and Socket.IO. */
export const SERVER_BASE_URL = (import.meta.env.VITE_SERVER_URL ?? DEFAULT_SERVER_URL).replace(
    /\/+$/,
    ""
);

/** Base URL of the JSON API mounted under `/api`. */
export const API_BASE_URL = `${SERVER_BASE_URL}/api`;

/** Resolves a server-stored asset path (e.g. `/uploads/...`) to a loadable URL. */
export function assetUrl(path: string | null | undefined): string | null {
    if (!path) {
        return null;
    }

    if (/^(https?:|blob:|data:)/i.test(path)) {
        return path;
    }

    return `${SERVER_BASE_URL}${path.startsWith("/") ? "" : "/"}${path}`;
}
