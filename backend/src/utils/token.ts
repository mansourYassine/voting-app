import jwt, { type JwtPayload } from 'jsonwebtoken';
import { type CommitteeRole } from '../types/committee.types.js';

export const ACCESS_TOKEN_TTL_SECONDS = 8 * 60 * 60; // 8 hours
export const REFRESH_TOKEN_TTL_SECONDS = 10 * 24 * 60 * 60; // 10 days
export const REFRESH_COOKIE_NAME = 'refreshToken';

const secret = process.env.JWT_SECRET;

if (!secret) {
    throw new Error('JWT_SECRET environment variable is not set');
}

const JWT_SECRET: string = secret;

export interface TokenPayload {
    sub: number;
    username: string;
    role: CommitteeRole;
    type: 'access' | 'refresh';
    iat: number;
    exp: number;
}

interface TokenSubject {
    id: string | number;
    username: string;
    role: CommitteeRole;
}

function createToken(
    user: TokenSubject,
    type: TokenPayload['type'],
    expiresInSeconds: number
): string {
    return jwt.sign(
        {
            sub: Number(user.id),
            username: user.username,
            role: user.role,
            type,
        },
        JWT_SECRET,
        {
            algorithm: 'HS256',
            expiresIn: expiresInSeconds,
        }
    );
}

export function signAccessToken(user: TokenSubject): string {
    return createToken(user, 'access', ACCESS_TOKEN_TTL_SECONDS);
}

export function signRefreshToken(user: TokenSubject): string {
    return createToken(user, 'refresh', REFRESH_TOKEN_TTL_SECONDS);
}

/**
 * Verifies a token's signature and expiry and returns its payload, or `null`
 * when the token is malformed, tampered with, or expired.
 */
export function verifyToken(token: string): TokenPayload | null {
    let decoded: string | JwtPayload;

    try {
        decoded = jwt.verify(token, JWT_SECRET, { algorithms: ['HS256'] });
    } catch {
        return null;
    }

    if (typeof decoded === 'string') {
        return null;
    }

    const claims = decoded as Record<string, unknown>;
    const role = claims.role;
    const type = claims.type;

    if (
        typeof claims.sub !== 'number' ||
        typeof claims.username !== 'string' ||
        (role !== 'ADMIN' && role !== 'COMMITTEE') ||
        (type !== 'access' && type !== 'refresh') ||
        typeof claims.iat !== 'number' ||
        typeof claims.exp !== 'number'
    ) {
        return null;
    }

    return {
        sub: claims.sub,
        username: claims.username,
        role,
        type,
        iat: claims.iat,
        exp: claims.exp,
    };
}
