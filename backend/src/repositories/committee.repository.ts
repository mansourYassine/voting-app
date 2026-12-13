import { pool } from '../db.js';
import {
    type CommitteeRow,
    type UpdateCommitteeInput,
} from '../types/committee.types.js';

const COLUMNS = `id, username, first_name, last_name, role, is_active, created_at`;

export async function findAll(): Promise<CommitteeRow[]> {
    const result = await pool.query<CommitteeRow>(
        `SELECT ${COLUMNS}
        FROM users
        WHERE role IN ('ADMIN', 'COMMITTEE')`
    );

    return result.rows;
}

export async function findById(committeeId: number): Promise<CommitteeRow | undefined> {
    const result = await pool.query<CommitteeRow>(
        `SELECT ${COLUMNS}
        FROM users
        WHERE id = $1
          AND role IN ('ADMIN', 'COMMITTEE')`,
        [committeeId]
    );

    return result.rows[0];
}

export async function insert(input: {
    username: string;
    passwordHash: string;
    firstName: string;
    lastName: string;
}): Promise<CommitteeRow> {
    const result = await pool.query<CommitteeRow>(
        `INSERT INTO users (username, password_hash, first_name, last_name)
        VALUES ($1, $2, $3, $4)
        RETURNING ${COLUMNS}`,
        [
            input.username,
            input.passwordHash,
            input.firstName,
            input.lastName,
        ]
    );

    return result.rows[0];
}

export async function updateById(
    committeeId: number,
    input: UpdateCommitteeInput,
    passwordHash: string | null
): Promise<CommitteeRow | undefined> {
    const result = await pool.query<CommitteeRow>(
        `UPDATE users
        SET username = $1,
            password_hash = COALESCE($2, password_hash),
            first_name = $3,
            last_name = $4,
            is_active = $5
        WHERE id = $6
          AND role = 'COMMITTEE'
        RETURNING ${COLUMNS}`,
        [
            input.username,
            passwordHash,
            input.firstName,
            input.lastName,
            input.isActive,
            committeeId,
        ]
    );

    return result.rows[0];
}

export async function deleteById(committeeId: number): Promise<boolean> {
    const result = await pool.query(
        `DELETE FROM users
        WHERE id = $1
          AND role = 'COMMITTEE'`,
        [committeeId]
    );

    return (result.rowCount ?? 0) > 0;
}
