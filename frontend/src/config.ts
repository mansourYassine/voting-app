const DEFAULT_SERVER_URL = "http://localhost:3000";

/** Root of the backend server, used for auth routes and Socket.IO. */
export const SERVER_BASE_URL = (import.meta.env.VITE_SERVER_URL ?? DEFAULT_SERVER_URL).replace(
    /\/+$/,
    ""
);

/** Base URL of the JSON API mounted under `/api`. */
export const API_BASE_URL = `${SERVER_BASE_URL}/api`;
