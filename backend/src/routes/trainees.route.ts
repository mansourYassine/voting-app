import express from 'express';
import { getAllTrainees } from '../controllers/trainee.controller.js';

const router = express.Router();

router.get('/', getAllTrainees);

export default router;