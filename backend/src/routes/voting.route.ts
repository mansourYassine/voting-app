import { Router } from "express";
import { authenticate } from "../middlewares/auth.middleware.js";
import { authorize } from "../middlewares/authorize.middleware.js";
import { validateParams } from "../middlewares/validation.middleware.js";
import {
    getVotingState,
    openTrainee,
    startCompetition,
    stopCompetition,
} from "../controllers/voting.controller.js";
import { openTraineeParamsSchema } from "../validations/voting.validation.js";

const router = Router();

router.use(authenticate);

router.get('/state', authorize('ADMIN', 'COMMITTEE'), getVotingState);
router.post('/start', authorize('ADMIN'), startCompetition);
router.post('/stop', authorize('ADMIN'), stopCompetition);
router.post(
    '/trainees/:traineeId/open',
    authorize('ADMIN'),
    validateParams(openTraineeParamsSchema),
    openTrainee
);

export default router;
