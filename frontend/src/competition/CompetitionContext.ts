import { createContext } from "react";
import {
    type CompetitionVotingState,
    type SaveRankingInput,
    type SubmitVoteInput,
} from "../types/voting";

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
    openTrainee: (traineeId: number) => Promise<void>;
    submitVote: (input: SubmitVoteInput) => Promise<void>;
    revealScores: () => Promise<void>;
    revealTotal: () => Promise<void>;
    nextTrainee: () => Promise<void>;
    startDeliberation: () => Promise<void>;
    saveRanking: (input: SaveRankingInput) => Promise<void>;
    publishRanking: () => Promise<void>;
    endCompetition: () => Promise<void>;
    reconnect: () => void;
}

export const CompetitionContext = createContext<CompetitionContextValue | null>(
    null
);
