import type { Server as HttpServer } from "node:http";
import { Server } from "socket.io";
import { CLIENT_ORIGINS } from "../config.js";
import { registerCompetitionNamespace } from "./competition.handlers.js";
import { registerDisplayNamespace } from "./display.handlers.js";

let io: Server | undefined;

export function initSocket(httpServer: HttpServer): Server {
    const server = new Server(httpServer, {
        cors: { origin: CLIENT_ORIGINS }
    });
    registerCompetitionNamespace(server);
    registerDisplayNamespace(server);
    io = server;
    return server;
}

export function getIo(): Server {
    if (!io) throw new Error("Socket.IO not initialized");
    return io;
}
