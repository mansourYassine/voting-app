import { UnauthorizedError } from '../errors/unauthorized.error.js';
import {
    findUserById,
    findUserByUsername,
} from '../repositories/user.repository.js';
import {
    type AuthTokens,
} from '../types/auth.types.js';
import { type LoginInput } from '../types/committee.types.js';
import { verifyPassword } from '../utils/password.js';
import {
    signAccessToken,
    signRefreshToken,
    verifyToken,
} from '../utils/token.js';

export async function login(input: LoginInput): Promise<AuthTokens> {
    const user = await findUserByUsername(input.username);

    if (!user || !(await verifyPassword(input.password, user.password_hash))) {
        throw new UnauthorizedError('Invalid username or password');
    }

    if (!user.is_active) {
        throw new UnauthorizedError('Account is inactive');
    }

    return {
        accessToken: signAccessToken(user),
        refreshToken: signRefreshToken(user),
    };
}

export async function refreshAccessToken(
    refreshToken: string
): Promise<{ accessToken: string }> {
    const payload = verifyToken(refreshToken);

    if (!payload || payload.type !== 'refresh') {
        throw new UnauthorizedError('Invalid refresh token');
    }

    const user = await findUserById(payload.sub);

    if (!user || !user.is_active) {
        throw new UnauthorizedError('Invalid refresh token');
    }

    return {
        accessToken: signAccessToken(user),
    };
}
