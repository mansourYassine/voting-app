import { type Request, type Response } from 'express';
import { DuplicateTraineeError } from '../errors/duplicate-trainee.error.js';
import {
    createTrainee as createTraineeService,
    deleteTrainee as deleteTraineeService,
    getAllTrainees as getAllTraineesService,
    getTraineeById as getTraineeByIdService,
    updateTrainee as updateTraineeService,
} from '../services/trainee.service.js';
import {
    type CreateTraineeInput,
    type UpdateTraineeInput,
} from '../types/trainee.types.js';
import { parseTraineeId } from '../utils/helpers.js';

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
    const traineeId = parseTraineeId(req.params.id);

    if (traineeId === null) {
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

export async function updateTrainee(
    req: Request<{ id: string }, {}, UpdateTraineeInput>,
    res: Response
): Promise<void> {
    const traineeId = parseTraineeId(req.params.id);

    if (traineeId === null) {
        res.status(400).json({ message: 'Invalid trainee id' });
        return;
    }

    try {
        const trainee = await updateTraineeService(traineeId, req.body);

        if (!trainee) {
            res.status(404).json({ message: 'Trainee not found' });
            return;
        }

        res.status(200).json(trainee);
    } catch (error) {
        if (error instanceof DuplicateTraineeError) {
            res.status(409).json({ message: error.message });
            return;
        }

        console.error(`Failed to update trainee ${traineeId}:`, error);
        res.status(500).json({ message: 'Failed to update trainee' });
    }
}

export async function deleteTrainee(
    req: Request<{ id: string }>,
    res: Response
): Promise<void> {
    const traineeId = parseTraineeId(req.params.id);

    if (traineeId === null) {
        res.status(400).json({ message: 'Invalid trainee id' });
        return;
    }

    try {
        const deleted = await deleteTraineeService(traineeId);

        if (!deleted) {
            res.status(404).json({ message: 'Trainee not found' });
            return;
        }

        res.status(204).send();
    } catch (error) {
        console.error(`Failed to delete trainee ${traineeId}:`, error);
        res.status(500).json({ message: 'Failed to delete trainee' });
    }
}
