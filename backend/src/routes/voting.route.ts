import { Router } from "express";
import { authenticate } from "../middlewares/auth.middleware.js";
import { authorize } from "../middlewares/authorize.middleware.js";
import {
    validateBody,
    validateParams,
} from "../middlewares/validation.middleware.js";
import {
    endCompetition,
    getVotingState,
    nextTrainee,
    openTrainee,
    publishRanking,
    revealScores,
    revealTotal,
    saveRanking,
    startCompetition,
    startDeliberation,
    stopCompetition,
    submitCurrentVote,
} from "../controllers/voting.controller.js";
import {
    openTraineeParamsSchema,
    saveRankingSchema,
    submitVoteSchema,
} from "../validations/voting.validation.js";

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
router.put(
    '/votes/current',
    authorize('ADMIN', 'COMMITTEE'),
    validateBody(submitVoteSchema),
    submitCurrentVote
);
router.post('/reveal-scores', authorize('ADMIN'), revealScores);
router.post('/reveal-total', authorize('ADMIN'), revealTotal);
router.post('/next-trainee', authorize('ADMIN'), nextTrainee);
router.post('/deliberation', authorize('ADMIN'), startDeliberation);
router.put(
    '/ranking',
    authorize('ADMIN'),
    validateBody(saveRankingSchema),
    saveRanking
);
router.post('/publish-ranking', authorize('ADMIN'), publishRanking);
router.post('/end', authorize('ADMIN'), endCompetition);

export default router;
