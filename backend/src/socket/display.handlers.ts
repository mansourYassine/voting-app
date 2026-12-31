import type { Server } from 'socket.io';
import { getDisplayVotingState } from '../services/voting.service.js';

export const DISPLAY_NAMESPACE = '/display';
export const DISPLAY_STATE_EVENT = 'display:state';

export function registerDisplayNamespace(io: Server): void {
    const namespace = io.of(DISPLAY_NAMESPACE);

    namespace.on('connection', (socket) => {
        // Public read-only snapshot. No client-to-server events are handled.
        void getDisplayVotingState()
            .then((state) => {
                socket.emit(DISPLAY_STATE_EVENT, state);
            })
            .catch((error: unknown) => {
                console.error('Failed to emit initial display state', error);
            });
    });
}
