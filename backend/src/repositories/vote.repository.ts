import { type Queryable } from '../db.js';
import {
    type CriterionScore,
    type OwnVoteDetailRow,
} from '../types/voting.types.js';

export async function upsertVote(
    client: Queryable,
    competitionId: string,
    traineeId: string,
    committeeId: number
): Promise<string> {
    const result = await client.query<{ id: string }>(
        `INSERT INTO votes (competition_id, trainee_id, committee_id, updated_at)
        VALUES ($1, $2, $3, now())
        ON CONFLICT (competition_id, trainee_id, committee_id)
        DO UPDATE SET updated_at = now()
        RETURNING id`,
        [competitionId, traineeId, committeeId]
    );

    return result.rows[0].id;
}

export async function replaceVoteDetails(
    client: Queryable,
    voteId: string,
    scores: CriterionScore[]
): Promise<void> {
    await client.query(`DELETE FROM vote_details WHERE vote_id = $1`, [voteId]);

    await client.query(
        `INSERT INTO vote_details (vote_id, criterion_id, points)
        SELECT $1, s.criterion_id, s.points
        FROM unnest($2::bigint[], $3::int[]) AS s(criterion_id, points)`,
        [
            voteId,
            scores.map((score) => score.criterionId),
            scores.map((score) => score.points),
        ]
    );
}

export async function findOwnVoteDetails(
    client: Queryable,
    competitionId: string,
    traineeId: string,
    committeeId: number
): Promise<OwnVoteDetailRow[]> {
    const result = await client.query<OwnVoteDetailRow>(
        `SELECT vd.criterion_id,
                vd.points,
                v.updated_at
        FROM votes v
        JOIN vote_details vd ON vd.vote_id = v.id
        JOIN criteria c ON c.id = vd.criterion_id
        WHERE v.competition_id = $1
          AND v.trainee_id = $2
          AND v.committee_id = $3
        ORDER BY c.position`,
        [competitionId, traineeId, committeeId]
    );

    return result.rows;
}
