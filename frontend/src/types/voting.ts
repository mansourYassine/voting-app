import { type JudgeRole } from "./judge";

export type CompetitionStatus = "ACTIVE" | "COMPLETED" | "STOPPED";

export type CompetitionStage =
    | "WAITING"
    | "VOTING"
    | "SCORES"
    | "TOTAL"
    | "DELIBERATION"
    | "FINAL";

export interface Criterion {
    id: number;
    name: string;
    position: number;
}

export interface CompetitionTrainee {
    id: number;
    firstName: string;
    lastName: string;
    fieldOfStudy: string;
    pole: string;
    academicYear: string;
    photoUrl: string | null;
    completed: boolean;
}

export interface CompetitionJudge {
    id: number;
    username: string;
    firstName: string;
    lastName: string;
    role: JudgeRole;
    hasVoted: boolean;
}

export interface CriterionScore {
    criterionId: number;
    points: number;
}

export interface OwnVote {
    scores: CriterionScore[];
    updatedAt: string | null;
}

export interface JudgeScore {
    judgeId: number;
    firstName: string;
    lastName: string;
    score: number;
}

export interface CompetitionSummary {
    id: number;
    status: CompetitionStatus;
    stage: CompetitionStage;
    currentTrainee: CompetitionTrainee | null;
    startedAt: string;
    endedAt: string | null;
    publishedAt: string | null;
}

export interface TraineeResult {
    trainee: CompetitionTrainee;
    total: number;
}

export interface RankingEntry extends TraineeResult {
    rank: number;
}

export interface IdleVotingState {
    competition: null;
}

export interface AdminCompetitionState {
    competition: CompetitionSummary;
    criteria: Criterion[];
    trainees: CompetitionTrainee[];
    judges: CompetitionJudge[];
    ownVote: OwnVote | null;
    revealedScores: JudgeScore[] | null;
    total: number | null;
    results: TraineeResult[] | null;
    ranking: RankingEntry[] | null;
}

export interface CommitteeCompetitionState {
    competition: CompetitionSummary;
    criteria: Criterion[];
    ownVote: OwnVote | null;
    hasVoted: boolean;
}

export interface DisplayCompetitionState {
    competition: CompetitionSummary;
    criteria: Criterion[];
    revealedScores: JudgeScore[] | null;
    total: number | null;
    ranking: RankingEntry[] | null;
}

export type AdminVotingState = IdleVotingState | AdminCompetitionState;
export type CommitteeVotingState = IdleVotingState | CommitteeCompetitionState;
export type DisplayVotingState = IdleVotingState | DisplayCompetitionState;
export type CompetitionVotingState = AdminVotingState | CommitteeVotingState;

export interface SubmitVoteInput {
    scores: CriterionScore[];
}

export interface SaveRankingInput {
    traineeIds: number[];
}
