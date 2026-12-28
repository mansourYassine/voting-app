import type { Request, Response } from 'express';
import { startCompetition as startCompetitionService } from '../services/voting.service.js';

export async function startCompetition(
    _req: Request,
    res: Response
): Promise<void> {
    const state = await startCompetitionService();

    res.status(201).json(state);
}
