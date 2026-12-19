import { type NextFunction, type Request, type Response } from 'express';
import { ForbiddenError } from '../errors/forbidden.error.js';
import { UnauthorizedError } from '../errors/unauthorized.error.js';
import { type CommitteeRole } from '../types/committee.types.js';

/**
 * Allows the request through only when `req.user` (set by `authenticate`) has
 * one of the given roles. Must be registered after `authenticate`.
 */
export function authorize(...allowedRoles: CommitteeRole[]) {
    return (req: Request, _res: Response, next: NextFunction): void => {
        if (!req.user) {
            throw new UnauthorizedError('Access token is required');
        }

        if (!allowedRoles.includes(req.user.role)) {
            throw new ForbiddenError('You are not allowed to access this resource');
        }

        next();
    };
}
