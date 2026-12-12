import { type Request, type Response } from 'express';
import { getAllTrainees as getAllTraineesService } from '../services/trainee.service.js';

export async function getAllTrainees(_req: Request, res: Response): Promise<void> {
    try {
        const trainees = await getAllTraineesService();

        res.status(200).json(trainees);
    } catch (error) {
        console.error('Failed to fetch trainees:', error);
        res.status(500).json({ message: 'Failed to fetch trainees' });
    }
}
