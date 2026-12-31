import type { Request, Response } from 'express';
import { UnauthorizedError } from '../errors/unauthorized.error.js';
import { broadcastCompetitionState } from '../socket/broadcast.js';
import {
    endCompetition as endCompetitionService,
    getVotingState as getVotingStateService,
    nextTrainee as nextTraineeService,
    openTrainee as openTraineeService,
    publishRanking as publishRankingService,
    revealScores as revealScoresService,
    revealTotal as revealTotalService,
    saveRanking as saveRankingService,
    startCompetition as startCompetitionService,
    startDeliberation as startDeliberationService,
    stopCompetition as stopCompetitionService,
    submitCurrentVote as submitCurrentVoteService,
} from '../services/voting.service.js';
import {
    type SaveRankingInput,
    type SubmitVoteInput,
} from '../types/voting.types.js';

export async function startCompetition(
    req: Request,
    res: Response
): Promise<void> {
    if (!req.user) {
        throw new UnauthorizedError('Access token is required');
    }

    const state = await startCompetitionService(req.user.id);
    await broadcastCompetitionState();

    res.status(201).json(state);
}

export async function stopCompetition(
    _req: Request,
    res: Response
): Promise<void> {
    const state = await stopCompetitionService();
    await broadcastCompetitionState();

    res.status(200).json(state);
}

export async function openTrainee(
    req: Request<{ traineeId: string }>,
    res: Response
): Promise<void> {
    if (!req.user) {
        throw new UnauthorizedError('Access token is required');
    }

    const state = await openTraineeService(Number(req.params.traineeId), req.user.id);
    await broadcastCompetitionState();

    res.status(200).json(state);
}

export async function submitCurrentVote(
    req: Request<{}, {}, SubmitVoteInput>,
    res: Response
): Promise<void> {
    if (!req.user) {
        throw new UnauthorizedError('Access token is required');
    }

    const state = await submitCurrentVoteService(req.body, req.user);
    await broadcastCompetitionState();

    res.status(200).json(state);
}

export async function revealScores(
    req: Request,
    res: Response
): Promise<void> {
    if (!req.user) {
        throw new UnauthorizedError('Access token is required');
    }

    const state = await revealScoresService(req.user.id);
    await broadcastCompetitionState();

    res.status(200).json(state);
}

export async function revealTotal(
    req: Request,
    res: Response
): Promise<void> {
    if (!req.user) {
        throw new UnauthorizedError('Access token is required');
    }

    const state = await revealTotalService(req.user.id);
    await broadcastCompetitionState();

    res.status(200).json(state);
}

export async function nextTrainee(
    req: Request,
    res: Response
): Promise<void> {
    if (!req.user) {
        throw new UnauthorizedError('Access token is required');
    }

    const state = await nextTraineeService(req.user.id);
    await broadcastCompetitionState();

    res.status(200).json(state);
}

export async function startDeliberation(
    req: Request,
    res: Response
): Promise<void> {
    if (!req.user) {
        throw new UnauthorizedError('Access token is required');
    }

    const state = await startDeliberationService(req.user.id);
    await broadcastCompetitionState();

    res.status(200).json(state);
}

export async function saveRanking(
    req: Request<{}, {}, SaveRankingInput>,
    res: Response
): Promise<void> {
    if (!req.user) {
        throw new UnauthorizedError('Access token is required');
    }

    const state = await saveRankingService(req.body, req.user.id);
    await broadcastCompetitionState();

    res.status(200).json(state);
}

export async function publishRanking(
    req: Request,
    res: Response
): Promise<void> {
    if (!req.user) {
        throw new UnauthorizedError('Access token is required');
    }

    const state = await publishRankingService(req.user.id);
    await broadcastCompetitionState();

    res.status(200).json(state);
}

export async function endCompetition(
    _req: Request,
    res: Response
): Promise<void> {
    const state = await endCompetitionService();
    await broadcastCompetitionState();

    res.status(200).json(state);
}

export async function getVotingState(
    req: Request,
    res: Response
): Promise<void> {
    if (!req.user) {
        throw new UnauthorizedError('Access token is required');
    }

    const state = await getVotingStateService(req.user);

    res.status(200).json(state);
}
