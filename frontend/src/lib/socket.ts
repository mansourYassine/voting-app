import { io, type Socket } from "socket.io-client";
import { SERVER_BASE_URL } from "../config";
import { getAccessToken } from "../auth/session";

/** Authenticated namespace for admin and committee live snapshots. */
export function createCompetitionSocket(): Socket {
    return io(`${SERVER_BASE_URL}/competition`, {
        autoConnect: false,
        auth: (callback) => {
            callback({ token: getAccessToken() ?? "" });
        },
    });
}

/** Public read-only namespace for the conference-room display. */
export function createDisplaySocket(): Socket {
    return io(`${SERVER_BASE_URL}/display`, {
        autoConnect: false,
    });
}
