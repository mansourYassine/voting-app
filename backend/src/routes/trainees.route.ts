import express from 'express';
import {
    createTrainee,
    getAllTrainees,
    getTraineeById,
} from '../controllers/trainee.controller.js';
import { validateBody } from '../middlewares/validation.middleware.js';
import { createTraineeSchema } from '../validations/trainee.validation.js';

const router = express.Router();

router.get('/', getAllTrainees);
router.get('/:id', getTraineeById);
router.post('/', validateBody(createTraineeSchema), createTrainee);

export default router;