import type { Server, Socket } from "socket.io";

export function registerVotingHandlers(io: Server, socket: Socket): void {
    io.emit('message', 'You have connected successfully');
}
