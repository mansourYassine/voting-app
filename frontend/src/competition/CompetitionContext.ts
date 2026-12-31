import { createContext } from "react";
import { type CompetitionVotingState } from "../types/voting";

export type CompetitionConnectionStatus =
    | "loading"
    | "connected"
    | "reconnecting"
    | "disconnected";

export interface CompetitionContextValue {
    state: CompetitionVotingState | null;
    status: CompetitionConnectionStatus;
    error: string | null;
    hasActiveCompetition: boolean;
    start: () => Promise<void>;
    stop: () => Promise<void>;
    reconnect: () => void;
}

export const CompetitionContext = createContext<CompetitionContextValue | null>(
    null
);
