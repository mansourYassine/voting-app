import express from 'express';
import {
    createTrainee,
    getAllTrainees,
    getTraineeById,
    updateTrainee,
} from '../controllers/trainee.controller.js';
import { validateBody } from '../middlewares/validation.middleware.js';
import {
    createTraineeSchema,
    updateTraineeSchema,
} from '../validations/trainee.validation.js';

const router = express.Router();

router.get('/', getAllTrainees);
router.get('/:id', getTraineeById);
router.post('/', validateBody(createTraineeSchema), createTrainee);
router.put('/:id', validateBody(updateTraineeSchema), updateTrainee);

export default router;