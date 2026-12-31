import {
    type CompetitionJudge,
    type CompetitionRankingDetailRow,
    type CompetitionJudgeDetailRow,
    type CompetitionRow,
    type CompetitionSummary,
    type CompetitionTrainee,
    type CompetitionTraineeDetailRow,
    type Criterion,
    type CriterionRow,
    type JudgeScore,
    type JudgeScoreAggregateRow,
    type OwnVote,
    type OwnVoteDetailRow,
    type RankingEntry,
    type TraineeTotalAggregateRow,
} from '../types/voting.types.js';

export function mapCompetitionRowToSummary(
    row: CompetitionRow,
    currentTrainee: CompetitionTrainee | null
): CompetitionSummary {
    return {
        id: Number(row.id),
        status: row.status,
        stage: row.stage,
        currentTrainee,
        startedAt: row.started_at.toISOString(),
        endedAt: row.ended_at ? row.ended_at.toISOString() : null,
        publishedAt: row.published_at ? row.published_at.toISOString() : null,
    };
}

export function mapCriterionRowToCriterion(row: CriterionRow): Criterion {
    return {
        id: Number(row.id),
        name: row.name,
        position: row.position,
    };
}

export function mapCompetitionTraineeDetailRowToCompetitionTrainee(
    row: CompetitionTraineeDetailRow
): CompetitionTrainee {
    return {
        id: Number(row.id),
        firstName: row.first_name,
        lastName: row.last_name,
        fieldOfStudy: row.field_of_study,
        pole: row.pole,
        academicYear: row.academic_year,
        photoUrl: row.photo_url,
        completed: row.completed_at !== null,
    };
}

export function mapCompetitionJudgeDetailRowToCompetitionJudge(
    row: CompetitionJudgeDetailRow
): CompetitionJudge {
    return {
        id: Number(row.id),
        username: row.username,
        firstName: row.first_name,
        lastName: row.last_name,
        role: row.role,
        hasVoted: row.has_voted,
    };
}

export function mapJudgeScoreAggregateRowToJudgeScore(
    row: JudgeScoreAggregateRow
): JudgeScore {
    const rawScore = row.total_points / row.criteria_count;

    return {
        judgeId: Number(row.judge_id),
        firstName: row.first_name,
        lastName: row.last_name,
        score: Math.floor(rawScore + 0.5),
    };
}

export function mapTraineeTotalAggregateRowToTotal(
    row: TraineeTotalAggregateRow
): number {
    if (row.judge_count === 0) {
        return 0;
    }

    return Math.floor(row.total_points / row.judge_count + 0.5);
}

export function mapCompetitionRankingDetailRowToRankingEntry(
    row: CompetitionRankingDetailRow
): RankingEntry {
    return {
        rank: row.rank,
        trainee: mapCompetitionTraineeDetailRowToCompetitionTrainee(row),
        total: mapTraineeTotalAggregateRowToTotal(row),
    };
}

export function mapOwnVoteDetailRowsToOwnVote(
    rows: OwnVoteDetailRow[]
): OwnVote | null {
    if (rows.length === 0) {
        return null;
    }

    const updatedAt = rows[0].updated_at;

    return {
        scores: rows.map((row) => ({
            criterionId: Number(row.criterion_id),
            points: row.points,
        })),
        updatedAt: updatedAt ? updatedAt.toISOString() : null,
    };
}
