import { type Request, type Response } from 'express';
import { login as loginService } from '../services/auth.service.js';
import { type LoginInput } from '../types/committee.types.js';
import {
    REFRESH_COOKIE_NAME,
    REFRESH_TOKEN_TTL_SECONDS,
} from '../utils/token.js';

export default async function login(
    req: Request<{}, {}, LoginInput>,
    res: Response
): Promise<void> {
    const { accessToken, refreshToken } = await loginService(req.body);

    res.cookie(REFRESH_COOKIE_NAME, refreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: REFRESH_TOKEN_TTL_SECONDS * 1000,
        path: '/auth',
    });

    res.status(200).json({ accessToken });
}
