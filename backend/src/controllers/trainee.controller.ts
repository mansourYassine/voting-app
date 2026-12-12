import { type Request, type Response } from 'express';
import { DuplicateTraineeError } from '../errors/duplicate-trainee.error.js';
import {
    createTrainee as createTraineeService,
    getAllTrainees as getAllTraineesService,
    getTraineeById as getTraineeByIdService,
} from '../services/trainee.service.js';
import { type CreateTraineeInput } from '../types/trainee.types.js';

export async function getAllTrainees(_req: Request, res: Response): Promise<void> {
    try {
        const trainees = await getAllTraineesService();

        res.status(200).json(trainees);
    } catch (error) {
        console.error('Failed to fetch trainees:', error);
        res.status(500).json({ message: 'Failed to fetch trainees' });
    }
}

export async function getTraineeById(
    req: Request<{ id: string }>,
    res: Response
): Promise<void> {
    const traineeId = Number(req.params.id);

    if (!Number.isSafeInteger(traineeId) || traineeId <= 0) {
        res.status(400).json({ message: 'Invalid trainee id' });
        return;
    }

    try {
        const trainee = await getTraineeByIdService(traineeId);

        if (!trainee) {
            res.status(404).json({ message: 'Trainee not found' });
            return;
        }

        res.status(200).json(trainee);
    } catch (error) {
        console.error(`Failed to fetch trainee ${traineeId}:`, error);
        res.status(500).json({ message: 'Failed to fetch trainee' });
    }
}

export async function createTrainee(
    req: Request<{}, {}, CreateTraineeInput>,
    res: Response
): Promise<void> {
    try {
        const trainee = await createTraineeService(req.body);
        res.status(201).json(trainee);
    } catch (error) {
        if (error instanceof DuplicateTraineeError) {
            res.status(409).json({ message: error.message });
            return;
        }

        console.error('Failed to create trainee:', error);
        res.status(500).json({ message: 'Failed to create trainee' });
    }
}
