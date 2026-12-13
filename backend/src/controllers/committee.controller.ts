import { type Request, type Response } from 'express';
import {
    createCommittee as createCommitteeService,
    deleteCommittee as deleteCommitteeService,
    getAllCommittees as getAllCommitteesService,
    getCommitteeById as getCommitteeByIdService,
    updateCommittee as updateCommitteeService,
} from '../services/committee.service.js';
import {
    type CreateCommitteeInput,
    type UpdateCommitteeInput,
} from '../types/committee.types.js';

export async function getAllCommittees(_req: Request, res: Response): Promise<void> {
    const committees = await getAllCommitteesService();

    res.status(200).json(committees);
}

export async function getCommitteeById(
    req: Request<{ id: string }>,
    res: Response
): Promise<void> {
    const committee = await getCommitteeByIdService(Number(req.params.id));

    res.status(200).json(committee);
}

export async function createCommittee(
    req: Request<{}, {}, CreateCommitteeInput>,
    res: Response
): Promise<void> {
    const committee = await createCommitteeService(req.body);

    res.status(201).json(committee);
}

export async function updateCommittee(
    req: Request<{ id: string }, {}, UpdateCommitteeInput>,
    res: Response
): Promise<void> {
    const committee = await updateCommitteeService(
        Number(req.params.id),
        req.body
    );

    res.status(200).json(committee);
}

export async function deleteCommittee(
    req: Request<{ id: string }>,
    res: Response
): Promise<void> {
    await deleteCommitteeService(Number(req.params.id));

    res.status(204).send();
}
