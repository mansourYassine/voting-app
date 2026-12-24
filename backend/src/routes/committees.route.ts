import express from 'express';
import {
    createCommittee,
    deleteCommittee,
    getAllCommittees,
    getCommitteeById,
    updateCommittee,
} from '../controllers/committee.controller.js';
import { authenticate } from '../middlewares/auth.middleware.js';
import { authorize } from '../middlewares/authorize.middleware.js';
import { validateBody, validateParams } from '../middlewares/validation.middleware.js';
import {
    committeeIdParamsSchema,
    createCommitteeSchema,
    updateCommitteeSchema,
} from '../validations/committee.validation.js';

const router = express.Router();

router.use(authenticate, authorize('ADMIN'));

router.get('/', getAllCommittees);
router.get('/:id', validateParams(committeeIdParamsSchema), getCommitteeById);
router.post('/', validateBody(createCommitteeSchema), createCommittee);
router.put(
    '/:id',
    validateParams(committeeIdParamsSchema),
    validateBody(updateCommitteeSchema),
    updateCommittee
);
router.delete('/:id', validateParams(committeeIdParamsSchema), deleteCommittee);

export default router;
