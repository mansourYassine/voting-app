import { UnauthorizedError } from '../errors/unauthorized.error.js';
import { findUserByUsername } from '../repositories/user.repository.js';
import {
    type AuthTokens,
} from '../types/auth.types.js';
import { type LoginInput } from '../types/committee.types.js';
import { verifyPassword } from '../utils/password.js';
import { signAccessToken, signRefreshToken } from '../utils/token.js';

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
