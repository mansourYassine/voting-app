import { type Committee, type CommitteeRow } from '../types/committee.types.js';

export function mapCommitteeRowToCommittee(row: CommitteeRow): Committee {
    return {
        id: Number(row.id),
        username: row.username,
        firstName: row.first_name,
        lastName: row.last_name,
        role: row.role,
        isActive: row.is_active,
        createdAt: row.created_at.toISOString(),
    };
}
