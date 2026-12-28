import { withTransaction } from '../db.js';
import { BadRequestError } from '../errors/bad-request.error.js';
import { ConflictError } from '../errors/conflict.error.js';
import {
    mapCompetitionJudgeDetailRowToCompetitionJudge,
    mapCompetitionRowToSummary,
    mapCompetitionTraineeDetailRowToCompetitionTrainee,
    mapCriterionRowToCriterion,
} from '../mappers/voting.mapper.js';
import {
    findAllTraineeIds,
    findActiveCompetition,
    findActiveJudgeIds,
    findCompetitionJudges,
    findCompetitionTrainees,
    findCriteria,
    insertCompetition,
    insertJudgeSnapshots,
    insertTraineeSnapshots,
} from '../repositories/competition.repository.js';
import { type AdminCompetitionState } from '../types/voting.types.js';
import { isActiveCompetitionConflictError } from '../utils/helpers.js';

export async function startCompetition(): Promise<AdminCompetitionState> {
    try {
        return await withTransaction(async (client) => {
            const activeCompetition = await findActiveCompetition(client);

            if (activeCompetition) {
                throw new ConflictError('A competition is already active');
            }

            const judgeIds = await findActiveJudgeIds(client);

            if (judgeIds.length === 0) {
                throw new BadRequestError(
                    'Cannot start a competition without active judges'
                );
            }

            const traineeIds = await findAllTraineeIds(client);

            if (traineeIds.length === 0) {
                throw new BadRequestError(
                    'Cannot start a competition without trainees'
                );
            }

            const competition = await insertCompetition(client);

            await insertJudgeSnapshots(client, competition.id, judgeIds);
            await insertTraineeSnapshots(client, competition.id, traineeIds);

            const criteriaRows = await findCriteria(client);
            const traineeRows = await findCompetitionTrainees(
                client,
                competition.id
            );
            const judgeRows = await findCompetitionJudges(
                client,
                competition.id
            );

            return {
                competition: mapCompetitionRowToSummary(competition, null),
                criteria: criteriaRows.map(mapCriterionRowToCriterion),
                trainees: traineeRows.map(
                    mapCompetitionTraineeDetailRowToCompetitionTrainee
                ),
                judges: judgeRows.map(
                    mapCompetitionJudgeDetailRowToCompetitionJudge
                ),
                ownVote: null,
                revealedScores: null,
                total: null,
                results: null,
                ranking: null,
            };
        });
    } catch (error) {
        if (isActiveCompetitionConflictError(error)) {
            throw new ConflictError('A competition is already active');
        }

        throw error;
    }
}
