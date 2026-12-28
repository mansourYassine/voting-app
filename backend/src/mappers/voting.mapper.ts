import {
    type CompetitionJudge,
    type CompetitionJudgeDetailRow,
    type CompetitionRow,
    type CompetitionSummary,
    type CompetitionTrainee,
    type CompetitionTraineeDetailRow,
    type Criterion,
    type CriterionRow,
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
