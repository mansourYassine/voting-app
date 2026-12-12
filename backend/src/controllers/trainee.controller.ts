import { type Request, type Response } from 'express';
import {
    getAllTrainees as getAllTraineesService,
    getTraineeById as getTraineeByIdService,
} from '../services/trainee.service.js';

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
