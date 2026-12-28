import { Router } from "express";
import { authenticate } from "../middlewares/auth.middleware.js";
import { authorize } from "../middlewares/authorize.middleware.js";
import { startCompetition } from "../controllers/voting.controller.js";

const router = Router();

router.use(authenticate, authorize('ADMIN'));

router.post('/start', startCompetition);

export default router;


