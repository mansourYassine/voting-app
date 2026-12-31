import { type CommitteeRole } from './committee.types.js';

export type CompetitionStatus = 'ACTIVE' | 'COMPLETED' | 'STOPPED';

export type CompetitionStage =
    | 'WAITING'
    | 'VOTING'
    | 'SCORES'
    | 'TOTAL'
    | 'DELIBERATION'
    | 'FINAL';

/* -- Database row shapes (snake_case) -- */

export interface CompetitionRow {
    id: string;
    status: CompetitionStatus;
    stage: CompetitionStage;
    current_trainee_id: string | null;
    started_at: Date;
    ended_at: Date | null;
    published_at: Date | null;
}

export interface CompetitionJudgeRow {
    competition_id: string;
    user_id: string;
}

export interface CompetitionTraineeRow {
    competition_id: string;
    trainee_id: string;
    completed_at: Date | null;
}

export interface CriterionRow {
    id: string;
    name: string;
    position: number;
}

export interface VoteRow {
    id: string;
    competition_id: string;
    trainee_id: string;
    committee_id: string;
    created_at: Date;
    updated_at: Date | null;
}

export interface VoteDetailRow {
    vote_id: string;
    criterion_id: string;
    points: number;
}

/** Own vote details joined with the criteria order. */
export interface OwnVoteDetailRow {
    criterion_id: string;
    points: number;
    updated_at: Date | null;
}

export interface CompetitionRankingRow {
    competition_id: string;
    trainee_id: string;
    rank: number;
}

/** Snapshot trainee joined with its `trainees` data. */
export interface CompetitionTraineeDetailRow {
    id: string;
    first_name: string;
    last_name: string;
    field_of_study: string;
    pole: string;
    academic_year: string;
    photo_url: string | null;
    completed_at: Date | null;
}

/** Per-judge criterion points aggregated for the current trainee. */
export interface JudgeScoreAggregateRow {
    judge_id: string;
    first_name: string;
    last_name: string;
    total_points: number;
    criteria_count: number;
}

/** Snapshot trainee joined with aggregated total points and judge count. */
export interface CompetitionTraineeResultRow extends CompetitionTraineeDetailRow {
    total_points: number;
    judge_count: number;
}

/** Counts used to verify a saved ranking covers the snapshot. */
export interface RankingCompletenessRow {
    ranking_count: number;
    distinct_rank_count: number;
    matched_trainee_count: number;
    snapshot_trainee_count: number;
}

/** Ranked snapshot trainee joined with aggregated totals. */
export interface CompetitionRankingDetailRow extends CompetitionTraineeResultRow {
    rank: number;
}

/** Total criterion points for one trainee and the snapshot judge count. */
export interface TraineeTotalAggregateRow {
    total_points: number;
    judge_count: number;
}

/** Snapshot judge joined with its `users` data and voting status. */
export interface CompetitionJudgeDetailRow {
    id: string;
    username: string;
    first_name: string;
    last_name: string;
    role: CommitteeRole;
    has_voted: boolean;
}

/* -- API DTOs (camelCase) -- */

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
    role: CommitteeRole;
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

/** Display-rounded judge score out of 20 (raw average stays server-side). */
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

/** Trainee total out of 100, rounded for display. */
export interface TraineeResult {
    trainee: CompetitionTrainee;
    total: number;
}

export interface RankingEntry extends TraineeResult {
    rank: number;
}

/**
 * Role-filtered snapshots sent over REST and Socket.IO.
 * Score values are present only after the admin has revealed them.
 */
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

/* -- Validated request inputs -- */

export interface SubmitVoteInput {
    scores: CriterionScore[];
}

export interface SaveRankingInput {
    traineeIds: number[];
}
