import { type CookieOptions, type Request, type Response } from 'express';
import { UnauthorizedError } from '../errors/unauthorized.error.js';
import {
    login as loginService,
    refreshAccessToken,
} from '../services/auth.service.js';
import { type LoginInput } from '../types/committee.types.js';
import {
    REFRESH_COOKIE_NAME,
    REFRESH_TOKEN_TTL_SECONDS,
} from '../utils/token.js';

const REFRESH_COOKIE_OPTIONS: CookieOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/auth',
};

export default async function login(
    req: Request<{}, {}, LoginInput>,
    res: Response
): Promise<void> {
    const { accessToken, refreshToken } = await loginService(req.body);

    res.cookie(REFRESH_COOKIE_NAME, refreshToken, {
        ...REFRESH_COOKIE_OPTIONS,
        maxAge: REFRESH_TOKEN_TTL_SECONDS * 1000,
    });

    res.status(200).json({ accessToken });
}

export async function refresh(req: Request, res: Response): Promise<void> {
    const refreshToken = req.cookies?.[REFRESH_COOKIE_NAME];

    if (typeof refreshToken !== 'string') {
        throw new UnauthorizedError('Refresh token is required');
    }

    const { accessToken } = await refreshAccessToken(refreshToken);

    res.status(200).json({ accessToken });
}

export function me(req: Request, res: Response): void {
    if (!req.user) {
        throw new UnauthorizedError('Access token is required');
    }

    res.status(200).json(req.user);
}

export function logout(_req: Request, res: Response): void {
    res.clearCookie(REFRESH_COOKIE_NAME, REFRESH_COOKIE_OPTIONS);

    res.status(204).send();
}
