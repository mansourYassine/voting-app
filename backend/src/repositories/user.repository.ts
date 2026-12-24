import { pool } from '../db.js';
import { type UserRow } from '../types/auth.types.js';

export async function findUserByUsername(
    username: string
): Promise<UserRow | undefined> {
    const result = await pool.query<UserRow>(
        `SELECT id, username, password_hash, first_name, last_name, role, is_active, created_at
        FROM users
        WHERE username = $1`,
        [username]
    );

    return result.rows[0];
}

export async function findUserById(userId: number): Promise<UserRow | undefined> {
    const result = await pool.query<UserRow>(
        `SELECT id, username, password_hash, first_name, last_name, role, is_active, created_at
        FROM users
        WHERE id = $1`,
        [userId]
    );

    return result.rows[0];
}
