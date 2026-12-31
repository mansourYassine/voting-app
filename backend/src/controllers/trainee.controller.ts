import { type Request, type Response } from 'express';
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
import { type UploadedPhoto } from '../utils/uploads.js';

export async function getAllTrainees(_req: Request, res: Response): Promise<void> {
    const trainees = await getAllTraineesService();

    res.status(200).json(trainees);
}

export async function getTraineeById(
    req: Request<{ id: string }>,
    res: Response
): Promise<void> {
    const trainee = await getTraineeByIdService(Number(req.params.id));

    res.status(200).json(trainee);
}

export async function createTrainee(
    req: Request<{}, {}, CreateTraineeInput>,
    res: Response
): Promise<void> {
    const trainee = await createTraineeService(req.body, uploadedPhoto(req));

    res.status(201).json(trainee);
}

export async function updateTrainee(
    req: Request<{ id: string }, {}, UpdateTraineeInput>,
    res: Response
): Promise<void> {
    const trainee = await updateTraineeService(
        Number(req.params.id),
        req.body,
        uploadedPhoto(req)
    );

    res.status(200).json(trainee);
}

export async function deleteTrainee(
    req: Request<{ id: string }>,
    res: Response
): Promise<void> {
    await deleteTraineeService(Number(req.params.id));

    res.status(204).send();
}

function uploadedPhoto(req: Request): UploadedPhoto | undefined {
    if (!req.file) {
        return undefined;
    }

    return { buffer: req.file.buffer, mimetype: req.file.mimetype };
}
