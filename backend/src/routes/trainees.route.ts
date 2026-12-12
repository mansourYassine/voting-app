import express from 'express';
import {
    getAllTrainees,
    getTraineeById,
} from '../controllers/trainee.controller.js';

const router = express.Router();

router.get('/', getAllTrainees);
router.get('/:id', getTraineeById);

export default router;