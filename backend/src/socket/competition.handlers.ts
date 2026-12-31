import type { Server } from 'socket.io';
import { getCurrentUser } from '../services/auth.service.js';
import { getVotingState } from '../services/voting.service.js';
import { type Committee } from '../types/committee.types.js';

export const COMPETITION_NAMESPACE = '/competition';
export const COMPETITION_STATE_EVENT = 'competition:state';

function readAuthToken(auth: unknown): string | null {
    if (typeof auth !== 'object' || auth === null || !('token' in auth)) {
        return null;
    }

    const token = auth.token;

    return typeof token === 'string' && token.trim().length > 0
        ? token.trim()
        : null;
}

function unauthorizedError(): Error {
    return new Error('UNAUTHORIZED');
}

export function registerCompetitionNamespace(io: Server): void {
    const namespace = io.of(COMPETITION_NAMESPACE);

    namespace.use(async (socket, next) => {
        const token = readAuthToken(socket.handshake.auth);

        if (!token) {
            next(unauthorizedError());
            return;
        }

        try {
            const user = await getCurrentUser(token);
            socket.data.user = user;
            next();
        } catch {
            next(unauthorizedError());
        }
    });

    namespace.on('connection', (socket) => {
        const user = socket.data.user as Committee | undefined;

        if (!user) {
            socket.disconnect(true);
            return;
        }

        // Push the role-filtered snapshot on connect. Mutations never travel
        // over sockets: every state change comes from the REST API.
        void getVotingState(user)
            .then((state) => {
                socket.emit(COMPETITION_STATE_EVENT, state);
            })
            .catch((error: unknown) => {
                console.error(
                    'Failed to emit initial competition state',
                    error
                );
            });
    });
}
