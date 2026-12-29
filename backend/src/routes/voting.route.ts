import { Router } from "express";
import { authenticate } from "../middlewares/auth.middleware.js";
import { authorize } from "../middlewares/authorize.middleware.js";
import {
    getVotingState,
    startCompetition,
    stopCompetition,
} from "../controllers/voting.controller.js";

const router = Router();

router.use(authenticate);

router.get('/state', authorize('ADMIN', 'COMMITTEE'), getVotingState);
router.post('/start', authorize('ADMIN'), startCompetition);
router.post('/stop', authorize('ADMIN'), stopCompetition);

export default router;
