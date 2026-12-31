import { getVotingState, getDisplayVotingState } from '../services/voting.service.js';
import { type Committee } from '../types/committee.types.js';
import {
    type AdminVotingState,
    type CommitteeVotingState,
    type DisplayVotingState,
} from '../types/voting.types.js';
import {
    COMPETITION_NAMESPACE,
    COMPETITION_STATE_EVENT,
} from './competition.handlers.js';
import {
    DISPLAY_NAMESPACE,
    DISPLAY_STATE_EVENT,
} from './display.handlers.js';
import { getIo } from './index.js';

type CompetitionState = AdminVotingState | CommitteeVotingState;

/**
 * Pushes fresh snapshots to every connected competition and display client.
 * Called after a voting REST mutation has committed; failed mutations never
 * trigger a broadcast. Failures here are logged without failing the request.
 */
export async function broadcastCompetitionState(): Promise<void> {
    let io;

    try {
        io = getIo();
    } catch {
        return;
    }

    const competitionNamespace = io.of(COMPETITION_NAMESPACE);
    const stateByUserId = new Map<number, CompetitionState>();

    await Promise.all(
        [...competitionNamespace.sockets.values()].map(async (socket) => {
            const user = socket.data.user as Committee | undefined;

            if (!user) {
                return;
            }

            try {
                let state = stateByUserId.get(user.id);

                if (!state) {
                    state = await getVotingState(user);
                    stateByUserId.set(user.id, state);
                }

                socket.emit(COMPETITION_STATE_EVENT, state);
            } catch (error) {
                console.error(
                    'Failed to broadcast competition state to socket',
                    error
                );
            }
        })
    );

    const displayNamespace = io.of(DISPLAY_NAMESPACE);

    if (displayNamespace.sockets.size > 0) {
        try {
            const displayState: DisplayVotingState = await getDisplayVotingState();
            displayNamespace.emit(DISPLAY_STATE_EVENT, displayState);
        } catch (error) {
            console.error('Failed to broadcast display state', error);
        }
    }
}
