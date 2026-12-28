import { type Queryable } from '../db.js';
import { type OwnVoteDetailRow } from '../types/voting.types.js';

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
