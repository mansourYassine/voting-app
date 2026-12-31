import express from 'express';
import {
    createTrainee,
    deleteTrainee,
    getAllTrainees,
    getTraineeById,
    updateTrainee,
} from '../controllers/trainee.controller.js';
import { authenticate } from '../middlewares/auth.middleware.js';
import { authorize } from '../middlewares/authorize.middleware.js';
import { validateBody, validateParams } from '../middlewares/validation.middleware.js';
import {
    createTraineeSchema,
    traineeIdParamsSchema,
    updateTraineeSchema,
} from '../validations/trainee.validation.js';
import { traineePhotoUpload } from '../utils/uploads.js';

const router = express.Router();

router.use(authenticate, authorize('ADMIN'));

router.get('/', getAllTrainees);
router.get('/:id', validateParams(traineeIdParamsSchema), getTraineeById);
router.post('/', traineePhotoUpload, validateBody(createTraineeSchema), createTrainee);
router.put(
    '/:id',
    validateParams(traineeIdParamsSchema),
    traineePhotoUpload,
    validateBody(updateTraineeSchema),
    updateTrainee
);
router.delete('/:id', validateParams(traineeIdParamsSchema), deleteTrainee);

export default router;
