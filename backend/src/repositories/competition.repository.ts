import { type Queryable } from '../db.js';
import {
    type CompetitionJudgeDetailRow,
    type CompetitionRankingDetailRow,
    type CompetitionRow,
    type CompetitionStage,
    type CompetitionTraineeDetailRow,
    type CompetitionTraineeResultRow,
    type CriterionRow,
    type JudgeScoreAggregateRow,
    type RankingCompletenessRow,
    type TraineeTotalAggregateRow,
} from '../types/voting.types.js';

const COMPETITION_COLUMNS = `id, status, stage, current_trainee_id, started_at, ended_at, published_at`;

export async function findActiveCompetition(
    client: Queryable
): Promise<CompetitionRow | undefined> {
    const result = await client.query<CompetitionRow>(
        `SELECT ${COMPETITION_COLUMNS}
        FROM competitions
        WHERE status = 'ACTIVE'`
    );

    return result.rows[0];
}

export async function findActiveCompetitionForUpdate(
    client: Queryable
): Promise<CompetitionRow | undefined> {
    const result = await client.query<CompetitionRow>(
        `SELECT ${COMPETITION_COLUMNS}
        FROM competitions
        WHERE status = 'ACTIVE'
        FOR UPDATE`
    );

    return result.rows[0];
}

export async function stopCompetition(
    client: Queryable,
    competitionId: string
): Promise<void> {
    await client.query(
        `UPDATE competitions
        SET status = 'STOPPED',
            stage = 'WAITING',
            current_trainee_id = NULL,
            ended_at = now()
        WHERE id = $1`,
        [competitionId]
    );
}

export async function isCompetitionJudge(
    client: Queryable,
    competitionId: string,
    userId: number
): Promise<boolean> {
    const result = await client.query<{ exists: boolean }>(
        `SELECT EXISTS (
            SELECT 1
            FROM competition_judges
            WHERE competition_id = $1
              AND user_id = $2
        ) AS exists`,
        [competitionId, userId]
    );

    return result.rows[0].exists;
}

export async function openCompetitionForTrainee(
    client: Queryable,
    competitionId: string,
    traineeId: string
): Promise<CompetitionRow> {
    const result = await client.query<CompetitionRow>(
        `UPDATE competitions
        SET current_trainee_id = $2,
            stage = 'VOTING'
        WHERE id = $1
        RETURNING ${COMPETITION_COLUMNS}`,
        [competitionId, traineeId]
    );

    return result.rows[0];
}

export async function setCompetitionStage(
    client: Queryable,
    competitionId: string,
    stage: CompetitionStage
): Promise<CompetitionRow> {
    const result = await client.query<CompetitionRow>(
        `UPDATE competitions
        SET stage = $2
        WHERE id = $1
        RETURNING ${COMPETITION_COLUMNS}`,
        [competitionId, stage]
    );

    return result.rows[0];
}

export async function findJudgeScoreAggregates(
    client: Queryable,
    competitionId: string,
    traineeId: string
): Promise<JudgeScoreAggregateRow[]> {
    const result = await client.query<JudgeScoreAggregateRow>(
        `SELECT u.id AS judge_id,
                u.first_name,
                u.last_name,
                SUM(vd.points)::int AS total_points,
                COUNT(vd.criterion_id)::int AS criteria_count
        FROM competition_judges cj
        JOIN users u ON u.id = cj.user_id
        JOIN votes v ON v.competition_id = cj.competition_id
                    AND v.committee_id = cj.user_id
                    AND v.trainee_id = $2
        JOIN vote_details vd ON vd.vote_id = v.id
        WHERE cj.competition_id = $1
        GROUP BY u.id, u.first_name, u.last_name
        ORDER BY u.id`,
        [competitionId, traineeId]
    );

    return result.rows;
}

export async function findTraineeTotalAggregate(
    client: Queryable,
    competitionId: string,
    traineeId: string
): Promise<TraineeTotalAggregateRow> {
    const result = await client.query<TraineeTotalAggregateRow>(
        `SELECT COALESCE(SUM(vd.points), 0)::int AS total_points,
                (
                    SELECT COUNT(*)::int
                    FROM competition_judges
                    WHERE competition_id = $1
                ) AS judge_count
        FROM votes v
        JOIN vote_details vd ON vd.vote_id = v.id
        WHERE v.competition_id = $1
          AND v.trainee_id = $2`,
        [competitionId, traineeId]
    );

    return result.rows[0];
}

export async function completeCompetitionTrainee(
    client: Queryable,
    competitionId: string,
    traineeId: string
): Promise<void> {
    await client.query(
        `UPDATE competition_trainees
        SET completed_at = now()
        WHERE competition_id = $1
          AND trainee_id = $2`,
        [competitionId, traineeId]
    );
}

export async function returnCompetitionToWaiting(
    client: Queryable,
    competitionId: string
): Promise<CompetitionRow> {
    const result = await client.query<CompetitionRow>(
        `UPDATE competitions
        SET stage = 'WAITING',
            current_trainee_id = NULL
        WHERE id = $1
        RETURNING ${COMPETITION_COLUMNS}`,
        [competitionId]
    );

    return result.rows[0];
}

export async function findCompetitionResults(
    client: Queryable,
    competitionId: string
): Promise<CompetitionTraineeResultRow[]> {
    const result = await client.query<CompetitionTraineeResultRow>(
        `SELECT t.id,
                t.first_name,
                t.last_name,
                t.field_of_study,
                t.pole,
                t.academic_year,
                t.photo_url,
                ct.completed_at,
                COALESCE(SUM(vd.points), 0)::int AS total_points,
                (
                    SELECT COUNT(*)::int
                    FROM competition_judges
                    WHERE competition_id = $1
                ) AS judge_count
        FROM competition_trainees ct
        JOIN trainees t ON t.id = ct.trainee_id
        LEFT JOIN votes v ON v.competition_id = ct.competition_id
                         AND v.trainee_id = ct.trainee_id
        LEFT JOIN vote_details vd ON vd.vote_id = v.id
        WHERE ct.competition_id = $1
        GROUP BY t.id, ct.completed_at
        ORDER BY total_points DESC, t.first_name, t.last_name, t.id`,
        [competitionId]
    );

    return result.rows;
}

export async function deleteCompetitionRankings(
    client: Queryable,
    competitionId: string
): Promise<void> {
    await client.query(
        `DELETE FROM competition_rankings
        WHERE competition_id = $1`,
        [competitionId]
    );
}

export async function insertCompetitionRankings(
    client: Queryable,
    competitionId: string,
    traineeIds: number[]
): Promise<void> {
    await client.query(
        `INSERT INTO competition_rankings (competition_id, trainee_id, rank)
        SELECT $1, r.trainee_id, r.position::int
        FROM unnest($2::bigint[]) WITH ORDINALITY AS r(trainee_id, position)`,
        [competitionId, traineeIds]
    );
}

export async function findCompetitionRankings(
    client: Queryable,
    competitionId: string
): Promise<CompetitionRankingDetailRow[]> {
    const result = await client.query<CompetitionRankingDetailRow>(
        `SELECT t.id,
                t.first_name,
                t.last_name,
                t.field_of_study,
                t.pole,
                t.academic_year,
                t.photo_url,
                ct.completed_at,
                r.rank,
                COALESCE(SUM(vd.points), 0)::int AS total_points,
                (
                    SELECT COUNT(*)::int
                    FROM competition_judges
                    WHERE competition_id = $1
                ) AS judge_count
        FROM competition_rankings r
        JOIN competition_trainees ct ON ct.competition_id = r.competition_id
                                    AND ct.trainee_id = r.trainee_id
        JOIN trainees t ON t.id = r.trainee_id
        LEFT JOIN votes v ON v.competition_id = r.competition_id
                         AND v.trainee_id = r.trainee_id
        LEFT JOIN vote_details vd ON vd.vote_id = v.id
        WHERE r.competition_id = $1
        GROUP BY t.id, ct.completed_at, r.rank
        ORDER BY r.rank`,
        [competitionId]
    );

    return result.rows;
}

export async function getCompetitionRankingCompleteness(
    client: Queryable,
    competitionId: string
): Promise<RankingCompletenessRow> {
    const result = await client.query<RankingCompletenessRow>(
        `SELECT (
                    SELECT COUNT(*)::int
                    FROM competition_rankings
                    WHERE competition_id = $1
                ) AS ranking_count,
                (
                    SELECT COUNT(DISTINCT rank)::int
                    FROM competition_rankings
                    WHERE competition_id = $1
                ) AS distinct_rank_count,
                (
                    SELECT COUNT(*)::int
                    FROM competition_rankings r
                    JOIN competition_trainees ct
                      ON ct.competition_id = r.competition_id
                     AND ct.trainee_id = r.trainee_id
                    WHERE r.competition_id = $1
                ) AS matched_trainee_count,
                (
                    SELECT COUNT(*)::int
                    FROM competition_trainees
                    WHERE competition_id = $1
                ) AS snapshot_trainee_count`,
        [competitionId]
    );

    return result.rows[0];
}

export async function publishCompetition(
    client: Queryable,
    competitionId: string
): Promise<CompetitionRow> {
    const result = await client.query<CompetitionRow>(
        `UPDATE competitions
        SET stage = 'FINAL',
            published_at = now()
        WHERE id = $1
        RETURNING ${COMPETITION_COLUMNS}`,
        [competitionId]
    );

    return result.rows[0];
}

export async function endCompetition(
    client: Queryable,
    competitionId: string
): Promise<CompetitionRow> {
    const result = await client.query<CompetitionRow>(
        `UPDATE competitions
        SET status = 'COMPLETED',
            ended_at = now()
        WHERE id = $1
        RETURNING ${COMPETITION_COLUMNS}`,
        [competitionId]
    );

    return result.rows[0];
}

export async function findLatestCompletedCompetition(
    client: Queryable
): Promise<CompetitionRow | undefined> {
    const result = await client.query<CompetitionRow>(
        `SELECT ${COMPETITION_COLUMNS}
        FROM competitions
        WHERE status = 'COMPLETED'
        ORDER BY ended_at DESC NULLS LAST, id DESC
        LIMIT 1`
    );

    return result.rows[0];
}

export async function findActiveJudgeIds(client: Queryable): Promise<string[]> {
    const result = await client.query<{ id: string }>(
        `SELECT id
        FROM users
        WHERE is_active = TRUE
          AND role IN ('ADMIN', 'COMMITTEE')
        ORDER BY id`
    );

    return result.rows.map((row) => row.id);
}

export async function findAllTraineeIds(client: Queryable): Promise<string[]> {
    const result = await client.query<{ id: string }>(
        `SELECT id
        FROM trainees
        ORDER BY id`
    );

    return result.rows.map((row) => row.id);
}

export async function insertCompetition(client: Queryable): Promise<CompetitionRow> {
    const result = await client.query<CompetitionRow>(
        `INSERT INTO competitions (status, stage)
        VALUES ('ACTIVE', 'WAITING')
        RETURNING ${COMPETITION_COLUMNS}`
    );

    return result.rows[0];
}

export async function insertJudgeSnapshots(
    client: Queryable,
    competitionId: string,
    judgeIds: string[]
): Promise<void> {
    await client.query(
        `INSERT INTO competition_judges (competition_id, user_id)
        SELECT $1, unnest($2::bigint[])`,
        [competitionId, judgeIds]
    );
}

export async function insertTraineeSnapshots(
    client: Queryable,
    competitionId: string,
    traineeIds: string[]
): Promise<void> {
    await client.query(
        `INSERT INTO competition_trainees (competition_id, trainee_id)
        SELECT $1, unnest($2::bigint[])`,
        [competitionId, traineeIds]
    );
}

export async function findCriteria(client: Queryable): Promise<CriterionRow[]> {
    const result = await client.query<CriterionRow>(
        `SELECT id, name, position
        FROM criteria
        ORDER BY position`
    );

    return result.rows;
}

export async function findCompetitionTrainees(
    client: Queryable,
    competitionId: string
): Promise<CompetitionTraineeDetailRow[]> {
    const result = await client.query<CompetitionTraineeDetailRow>(
        `SELECT t.id,
                t.first_name,
                t.last_name,
                t.field_of_study,
                t.pole,
                t.academic_year,
                t.photo_url,
                ct.completed_at
        FROM competition_trainees ct
        JOIN trainees t ON t.id = ct.trainee_id
        WHERE ct.competition_id = $1
        ORDER BY t.id`,
        [competitionId]
    );

    return result.rows;
}

export async function findCompetitionTraineeById(
    client: Queryable,
    competitionId: string,
    traineeId: string
): Promise<CompetitionTraineeDetailRow | undefined> {
    const result = await client.query<CompetitionTraineeDetailRow>(
        `SELECT t.id,
                t.first_name,
                t.last_name,
                t.field_of_study,
                t.pole,
                t.academic_year,
                t.photo_url,
                ct.completed_at
        FROM competition_trainees ct
        JOIN trainees t ON t.id = ct.trainee_id
        WHERE ct.competition_id = $1
          AND ct.trainee_id = $2`,
        [competitionId, traineeId]
    );

    return result.rows[0];
}

export async function findCompetitionJudges(
    client: Queryable,
    competitionId: string
): Promise<CompetitionJudgeDetailRow[]> {
    const result = await client.query<CompetitionJudgeDetailRow>(
        `SELECT u.id,
                u.username,
                u.first_name,
                u.last_name,
                u.role,
                EXISTS (
                    SELECT 1
                    FROM votes v
                    WHERE v.competition_id = cj.competition_id
                      AND v.trainee_id = c.current_trainee_id
                      AND v.committee_id = cj.user_id
                ) AS has_voted
        FROM competition_judges cj
        JOIN users u ON u.id = cj.user_id
        JOIN competitions c ON c.id = cj.competition_id
        WHERE cj.competition_id = $1
        ORDER BY u.id`,
        [competitionId]
    );

    return result.rows;
}
