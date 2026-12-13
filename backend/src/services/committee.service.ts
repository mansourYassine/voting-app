import { ConflictError } from '../errors/conflict.error.js';
import { ForbiddenError } from '../errors/forbidden.error.js';
import { NotFoundError } from '../errors/not-found.error.js';
import { mapCommitteeRowToCommittee } from '../mappers/committee.mapper.js';
import {
    deleteById,
    findAll,
    findById,
    insert,
    updateById,
} from '../repositories/committee.repository.js';
import {
    type Committee,
    type CreateCommitteeInput,
    type UpdateCommitteeInput,
} from '../types/committee.types.js';
import {
    isCommitteeInUseError,
    isDuplicateUsernameError,
} from '../utils/helpers.js';
import { hashPassword } from '../utils/password.js';

export async function getAllCommittees(): Promise<Committee[]> {
    const rows = await findAll();

    return rows.map(mapCommitteeRowToCommittee);
}

export async function getCommitteeById(committeeId: number): Promise<Committee> {
    const row = await findById(committeeId);

    if (!row) {
        throw new NotFoundError('Committee member not found');
    }

    return mapCommitteeRowToCommittee(row);
}

export async function createCommittee(
    input: CreateCommitteeInput
): Promise<Committee> {
    const passwordHash = await hashPassword(input.password);

    try {
        const row = await insert({
            username: input.username,
            passwordHash,
            firstName: input.firstName,
            lastName: input.lastName,
        });

        return mapCommitteeRowToCommittee(row);
    } catch (error) {
        if (isDuplicateUsernameError(error)) {
            throw new ConflictError('Username already exists');
        }

        throw error;
    }
}

export async function updateCommittee(
    committeeId: number,
    input: UpdateCommitteeInput
): Promise<Committee> {
    const existing = await findById(committeeId);

    if (!existing) {
        throw new NotFoundError('Committee member not found');
    }

    if (existing.role === 'ADMIN') {
        throw new ForbiddenError(
            'Admin accounts cannot be modified through this endpoint'
        );
    }

    const passwordHash = input.password
        ? await hashPassword(input.password)
        : null;

    try {
        const row = await updateById(committeeId, input, passwordHash);

        if (!row) {
            throw new NotFoundError('Committee member not found');
        }

        return mapCommitteeRowToCommittee(row);
    } catch (error) {
        if (isDuplicateUsernameError(error)) {
            throw new ConflictError('Username already exists');
        }

        throw error;
    }
}

export async function deleteCommittee(committeeId: number): Promise<void> {
    const existing = await findById(committeeId);

    if (!existing) {
        throw new NotFoundError('Committee member not found');
    }

    if (existing.role === 'ADMIN') {
        throw new ForbiddenError(
            'Admin accounts cannot be deleted through this endpoint'
        );
    }

    try {
        const deleted = await deleteById(committeeId);

        if (!deleted) {
            throw new NotFoundError('Committee member not found');
        }
    } catch (error) {
        if (isCommitteeInUseError(error)) {
            throw new ConflictError(
                'Committee member has votes and cannot be deleted'
            );
        }

        throw error;
    }
}
