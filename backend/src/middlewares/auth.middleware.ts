import { type NextFunction, type Request, type Response } from 'express';
import { UnauthorizedError } from '../errors/unauthorized.error.js';
import { getCurrentUser } from '../services/auth.service.js';

function getAccessToken(req: Request): string {
    const header = req.headers.authorization;
    const match = header ? /^Bearer\s+(.+)$/i.exec(header) : null;
    const token = match?.[1]?.trim();

    if (!token) {
        throw new UnauthorizedError('Access token is required');
    }

    return token;
}

/**
 * Verifies the Bearer access token, loads the matching active user, and
 * attaches it to `req.user`.
 */
export async function authenticate(
    req: Request,
    _res: Response,
    next: NextFunction
): Promise<void> {
    req.user = await getCurrentUser(getAccessToken(req));
    next();
}
