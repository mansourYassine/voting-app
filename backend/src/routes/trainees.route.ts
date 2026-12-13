import express from 'express';
import {
    createTrainee,
    deleteTrainee,
    getAllTrainees,
    getTraineeById,
    updateTrainee,
} from '../controllers/trainee.controller.js';
import { validateBody, validateParams } from '../middlewares/validation.middleware.js';
import {
    createTraineeSchema,
    traineeIdParamsSchema,
    updateTraineeSchema,
} from '../validations/trainee.validation.js';

const router = express.Router();

router.get('/', getAllTrainees);
router.get('/:id', validateParams(traineeIdParamsSchema), getTraineeById);
router.post('/', validateBody(createTraineeSchema), createTrainee);
router.put(
    '/:id',
    validateParams(traineeIdParamsSchema),
    validateBody(updateTraineeSchema),
    updateTrainee
);
router.delete('/:id', validateParams(traineeIdParamsSchema), deleteTrainee);

export default router;