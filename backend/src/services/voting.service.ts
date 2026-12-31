import { pool, type Queryable, withTransaction } from '../db.js';
import { BadRequestError } from '../errors/bad-request.error.js';
import { ConflictError } from '../errors/conflict.error.js';
import { ForbiddenError } from '../errors/forbidden.error.js';
import { NotFoundError } from '../errors/not-found.error.js';
import {
    mapCompetitionJudgeDetailRowToCompetitionJudge,
    mapCompetitionRowToSummary,
    mapCompetitionTraineeDetailRowToCompetitionTrainee,
    mapCompetitionRankingDetailRowToRankingEntry,
    mapCriterionRowToCriterion,
    mapJudgeScoreAggregateRowToJudgeScore,
    mapOwnVoteDetailRowsToOwnVote,
    mapTraineeTotalAggregateRowToTotal,
} from '../mappers/voting.mapper.js';
import {
    completeCompetitionTrainee,
    deleteCompetitionRankings,
    endCompetition as endCompetitionRepository,
    findAllTraineeIds,
    findActiveCompetition,
    findActiveCompetitionForUpdate,
    findActiveJudgeIds,
    findCompetitionJudges,
    findCompetitionRankings,
    findCompetitionResults,
    findCompetitionTraineeById,
    findCompetitionTrainees,
    findCriteria,
    findJudgeScoreAggregates,
    findLatestCompetition,
    findTraineeTotalAggregate,
    getCompetitionRankingCompleteness,
    insertCompetition,
    insertCompetitionRankings,
    insertJudgeSnapshots,
    insertTraineeSnapshots,
    isCompetitionJudge,
    openCompetitionForTrainee,
    publishCompetition,
    returnCompetitionToWaiting,
    setCompetitionStage,
    stopCompetition as stopCompetitionRepository,
} from '../repositories/competition.repository.js';
import {
    findOwnVoteDetails,
    replaceVoteDetails,
    upsertVote,
} from '../repositories/vote.repository.js';
import { type Committee } from '../types/committee.types.js';
import {
    type AdminCompetitionState,
    type AdminVotingState,
    type IdleVotingState,
    type CommitteeCompetitionState,
    type CommitteeVotingState,
    type CompetitionRow,
    type CompetitionTraineeResultRow,
    type DisplayCompetitionState,
    type DisplayVotingState,
    type JudgeScore,
    type RankingEntry,
    type SaveRankingInput,
    type SubmitVoteInput,
    type TraineeResult,
} from '../types/voting.types.js';
import { isActiveCompetitionConflictError } from '../utils/helpers.js';

function buildTraineeResults(rows: CompetitionTraineeResultRow[]): TraineeResult[] {
    return rows
        .map((row) => ({
            row,
            rawTotal:
                row.judge_count > 0 ? row.total_points / row.judge_count : 0,
        }))
        .sort((a, b) => {
            if (b.rawTotal !== a.rawTotal) {
                return b.rawTotal - a.rawTotal;
            }

            const aName = `${a.row.first_name} ${a.row.last_name}`.toLowerCase();
            const bName = `${b.row.first_name} ${b.row.last_name}`.toLowerCase();

            if (aName !== bName) {
                return aName < bName ? -1 : 1;
            }

            return Number(a.row.id) - Number(b.row.id);
        })
        .map(({ row }) => ({
            trainee: mapCompetitionTraineeDetailRowToCompetitionTrainee(row),
            total: mapTraineeTotalAggregateRowToTotal(row),
        }));
}

async function buildAdminState(
    client: Queryable,
    competition: CompetitionRow,
    userId: number
): Promise<AdminCompetitionState> {
    const criteriaRows = await findCriteria(client);
    const traineeRows = await findCompetitionTrainees(client, competition.id);
    const judgeRows = await findCompetitionJudges(client, competition.id);

    const currentTraineeRow = competition.current_trainee_id
        ? traineeRows.find(
              (row) => row.id === competition.current_trainee_id
          )
        : undefined;
    const currentTrainee = currentTraineeRow
        ? mapCompetitionTraineeDetailRowToCompetitionTrainee(currentTraineeRow)
        : null;

    const ownVoteRows = currentTraineeRow
        ? await findOwnVoteDetails(
              client,
              competition.id,
              currentTraineeRow.id,
              userId
          )
        : [];

    let revealedScores: JudgeScore[] | null = null;
    let total: number | null = null;
    let results: TraineeResult[] | null = null;
    let ranking: RankingEntry[] | null = null;

    if (
        currentTraineeRow &&
        (competition.stage === 'SCORES' || competition.stage === 'TOTAL')
    ) {
        const scoreRows = await findJudgeScoreAggregates(
            client,
            competition.id,
            currentTraineeRow.id
        );
        revealedScores = scoreRows.map(mapJudgeScoreAggregateRowToJudgeScore);
    }

    if (currentTraineeRow && competition.stage === 'TOTAL') {
        const totalRow = await findTraineeTotalAggregate(
            client,
            competition.id,
            currentTraineeRow.id
        );
        total = mapTraineeTotalAggregateRowToTotal(totalRow);
    }

    if (
        competition.stage === 'DELIBERATION' ||
        competition.stage === 'FINAL'
    ) {
        const resultRows = await findCompetitionResults(client, competition.id);
        results = buildTraineeResults(resultRows);

        const rankingRows = await findCompetitionRankings(
            client,
            competition.id
        );
        ranking =
            rankingRows.length > 0
                ? rankingRows.map(mapCompetitionRankingDetailRowToRankingEntry)
                : null;
    }

    return {
        competition: mapCompetitionRowToSummary(competition, currentTrainee),
        criteria: criteriaRows.map(mapCriterionRowToCriterion),
        trainees: traineeRows.map(
            mapCompetitionTraineeDetailRowToCompetitionTrainee
        ),
        judges: judgeRows.map(mapCompetitionJudgeDetailRowToCompetitionJudge),
        ownVote: mapOwnVoteDetailRowsToOwnVote(ownVoteRows),
        revealedScores,
        total,
        results,
        ranking,
    };
}

async function buildCommitteeState(
    client: Queryable,
    competition: CompetitionRow,
    userId: number
): Promise<CommitteeCompetitionState> {
    const criteriaRows = await findCriteria(client);
    const currentTraineeRow = competition.current_trainee_id
        ? await findCompetitionTraineeById(
              client,
              competition.id,
              competition.current_trainee_id
          )
        : undefined;
    const currentTrainee = currentTraineeRow
        ? mapCompetitionTraineeDetailRowToCompetitionTrainee(currentTraineeRow)
        : null;

    const ownVoteRows = currentTraineeRow
        ? await findOwnVoteDetails(
              client,
              competition.id,
              currentTraineeRow.id,
              userId
          )
        : [];
    const ownVote = mapOwnVoteDetailRowsToOwnVote(ownVoteRows);

    return {
        competition: mapCompetitionRowToSummary(competition, currentTrainee),
        criteria: criteriaRows.map(mapCriterionRowToCriterion),
        ownVote,
        hasVoted: ownVote !== null,
    };
}

async function buildDisplayState(
    client: Queryable,
    competition: CompetitionRow
): Promise<DisplayCompetitionState> {
    const criteriaRows = await findCriteria(client);
    const currentTraineeRow = competition.current_trainee_id
        ? await findCompetitionTraineeById(
              client,
              competition.id,
              competition.current_trainee_id
          )
        : undefined;
    const currentTrainee = currentTraineeRow
        ? mapCompetitionTraineeDetailRowToCompetitionTrainee(currentTraineeRow)
        : null;

    let revealedScores: JudgeScore[] | null = null;
    let total: number | null = null;
    let ranking: RankingEntry[] | null = null;

    if (
        currentTraineeRow &&
        (competition.stage === 'SCORES' || competition.stage === 'TOTAL')
    ) {
        const scoreRows = await findJudgeScoreAggregates(
            client,
            competition.id,
            currentTraineeRow.id
        );
        revealedScores = scoreRows.map(mapJudgeScoreAggregateRowToJudgeScore);
    }

    if (currentTraineeRow && competition.stage === 'TOTAL') {
        const totalRow = await findTraineeTotalAggregate(
            client,
            competition.id,
            currentTraineeRow.id
        );
        total = mapTraineeTotalAggregateRowToTotal(totalRow);
    }

    // Only published rankings are public; draft rankings stay admin-only.
    if (competition.stage === 'FINAL') {
        const rankingRows = await findCompetitionRankings(
            client,
            competition.id
        );
        ranking =
            rankingRows.length > 0
                ? rankingRows.map(mapCompetitionRankingDetailRowToRankingEntry)
                : null;
    }

    return {
        competition: mapCompetitionRowToSummary(competition, currentTrainee),
        criteria: criteriaRows.map(mapCriterionRowToCriterion),
        revealedScores,
        total,
        ranking,
    };
}

export async function startCompetition(
    userId: number
): Promise<AdminCompetitionState> {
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

            return buildAdminState(client, competition, userId);
        });
    } catch (error) {
        if (isActiveCompetitionConflictError(error)) {
            throw new ConflictError('A competition is already active');
        }

        throw error;
    }
}

export async function stopCompetition(): Promise<IdleVotingState> {
    return withTransaction(async (client) => {
        const activeCompetition = await findActiveCompetitionForUpdate(client);

        if (!activeCompetition) {
            throw new ConflictError('No active competition');
        }

        await stopCompetitionRepository(client, activeCompetition.id);

        return { competition: null };
    });
}

export async function openTrainee(
    traineeId: number,
    userId: number
): Promise<AdminCompetitionState> {
    return withTransaction(async (client) => {
        const activeCompetition = await findActiveCompetitionForUpdate(client);

        if (!activeCompetition) {
            throw new ConflictError('No active competition');
        }

        if (activeCompetition.stage !== 'WAITING') {
            throw new ConflictError(
                'Voting can only be opened while the competition is waiting'
            );
        }

        const trainee = await findCompetitionTraineeById(
            client,
            activeCompetition.id,
            String(traineeId)
        );

        if (!trainee) {
            throw new NotFoundError(
                'Trainee is not part of the active competition'
            );
        }

        if (trainee.completed_at !== null) {
            throw new ConflictError('Trainee has already completed');
        }

        const competition = await openCompetitionForTrainee(
            client,
            activeCompetition.id,
            String(traineeId)
        );

        return buildAdminState(client, competition, userId);
    });
}

export async function submitCurrentVote(
    input: SubmitVoteInput,
    user: Committee
): Promise<AdminCompetitionState | CommitteeCompetitionState> {
    return withTransaction(async (client) => {
        const activeCompetition = await findActiveCompetitionForUpdate(client);

        if (
            !activeCompetition ||
            activeCompetition.stage !== 'VOTING' ||
            activeCompetition.current_trainee_id === null
        ) {
            throw new ConflictError('No trainee is currently open for voting');
        }

        const isJudge = await isCompetitionJudge(
            client,
            activeCompetition.id,
            user.id
        );

        if (!isJudge) {
            throw new ForbiddenError(
                'You are not a judge in the active competition'
            );
        }

        const criteria = await findCriteria(client);
        const expectedIds = new Set(criteria.map((criterion) => Number(criterion.id)));
        const submittedIds = new Set(
            input.scores.map((score) => score.criterionId)
        );
        const missing = [...expectedIds].filter((id) => !submittedIds.has(id));
        const unknown = [...submittedIds].filter((id) => !expectedIds.has(id));

        if (missing.length > 0 || unknown.length > 0) {
            throw new BadRequestError(
                'Scores must cover exactly every criterion',
                { missingCriterionIds: missing, unknownCriterionIds: unknown }
            );
        }

        const voteId = await upsertVote(
            client,
            activeCompetition.id,
            activeCompetition.current_trainee_id,
            user.id
        );
        await replaceVoteDetails(client, voteId, input.scores);

        if (user.role === 'ADMIN') {
            return buildAdminState(client, activeCompetition, user.id);
        }

        return buildCommitteeState(client, activeCompetition, user.id);
    });
}

export async function revealScores(userId: number): Promise<AdminCompetitionState> {
    return withTransaction(async (client) => {
        const activeCompetition = await findActiveCompetitionForUpdate(client);

        if (
            !activeCompetition ||
            activeCompetition.stage !== 'VOTING' ||
            activeCompetition.current_trainee_id === null
        ) {
            throw new ConflictError('Scores can only be revealed while voting');
        }

        const judges = await findCompetitionJudges(client, activeCompetition.id);
        const missingVoters = judges.filter((judge) => !judge.has_voted);

        if (missingVoters.length > 0) {
            const names = missingVoters
                .map((judge) => `${judge.first_name} ${judge.last_name}`)
                .join(', ');

            throw new ConflictError(
                `Cannot reveal scores: ${missingVoters.length} judge(s) have not voted (${names})`
            );
        }

        const competition = await setCompetitionStage(
            client,
            activeCompetition.id,
            'SCORES'
        );

        return buildAdminState(client, competition, userId);
    });
}

export async function revealTotal(userId: number): Promise<AdminCompetitionState> {
    return withTransaction(async (client) => {
        const activeCompetition = await findActiveCompetitionForUpdate(client);

        if (
            !activeCompetition ||
            activeCompetition.stage !== 'SCORES' ||
            activeCompetition.current_trainee_id === null
        ) {
            throw new ConflictError(
                'Total can only be revealed after scores are revealed'
            );
        }

        const competition = await setCompetitionStage(
            client,
            activeCompetition.id,
            'TOTAL'
        );

        return buildAdminState(client, competition, userId);
    });
}

export async function nextTrainee(userId: number): Promise<AdminCompetitionState> {
    return withTransaction(async (client) => {
        const activeCompetition = await findActiveCompetitionForUpdate(client);

        if (
            !activeCompetition ||
            activeCompetition.stage !== 'TOTAL' ||
            activeCompetition.current_trainee_id === null
        ) {
            throw new ConflictError(
                'Next trainee can only be opened after the total is revealed'
            );
        }

        await completeCompetitionTrainee(
            client,
            activeCompetition.id,
            activeCompetition.current_trainee_id
        );
        const competition = await returnCompetitionToWaiting(
            client,
            activeCompetition.id
        );

        return buildAdminState(client, competition, userId);
    });
}

export async function startDeliberation(
    userId: number
): Promise<AdminCompetitionState> {
    return withTransaction(async (client) => {
        const activeCompetition = await findActiveCompetitionForUpdate(client);

        if (
            !activeCompetition ||
            activeCompetition.stage !== 'WAITING' ||
            activeCompetition.current_trainee_id !== null
        ) {
            throw new ConflictError(
                'Deliberation can only start while waiting between trainees'
            );
        }

        const traineeRows = await findCompetitionTrainees(
            client,
            activeCompetition.id
        );
        const remaining = traineeRows.filter(
            (row) => row.completed_at === null
        );

        if (remaining.length > 0) {
            throw new ConflictError(
                `Cannot start deliberation: ${remaining.length} trainee(s) have not completed`
            );
        }

        const competition = await setCompetitionStage(
            client,
            activeCompetition.id,
            'DELIBERATION'
        );

        return buildAdminState(client, competition, userId);
    });
}

export async function saveRanking(
    input: SaveRankingInput,
    userId: number
): Promise<AdminCompetitionState> {
    return withTransaction(async (client) => {
        const activeCompetition = await findActiveCompetitionForUpdate(client);

        if (
            !activeCompetition ||
            activeCompetition.stage !== 'DELIBERATION'
        ) {
            throw new ConflictError(
                'Ranking can only be saved during deliberation'
            );
        }

        const traineeRows = await findCompetitionTrainees(
            client,
            activeCompetition.id
        );
        const snapshotIds = new Set(
            traineeRows.map((row) => Number(row.id))
        );
        const submittedIds = new Set(input.traineeIds);
        const duplicates = input.traineeIds.filter(
            (id, index) => input.traineeIds.indexOf(id) !== index
        );
        const missing = [...snapshotIds].filter(
            (id) => !submittedIds.has(id)
        );
        const unknown = input.traineeIds.filter(
            (id) => !snapshotIds.has(id)
        );

        if (
            duplicates.length > 0 ||
            missing.length > 0 ||
            unknown.length > 0 ||
            input.traineeIds.length !== snapshotIds.size
        ) {
            throw new BadRequestError(
                'Ranking must include every trainee exactly once',
                { missingTraineeIds: missing, unknownTraineeIds: unknown }
            );
        }

        await deleteCompetitionRankings(client, activeCompetition.id);
        await insertCompetitionRankings(
            client,
            activeCompetition.id,
            input.traineeIds
        );

        return buildAdminState(client, activeCompetition, userId);
    });
}

export async function publishRanking(
    userId: number
): Promise<AdminCompetitionState> {
    return withTransaction(async (client) => {
        const activeCompetition = await findActiveCompetitionForUpdate(client);

        if (
            !activeCompetition ||
            activeCompetition.stage !== 'DELIBERATION'
        ) {
            throw new ConflictError(
                'Ranking can only be published during deliberation'
            );
        }

        const completeness = await getCompetitionRankingCompleteness(
            client,
            activeCompetition.id
        );

        if (
            completeness.snapshot_trainee_count === 0 ||
            completeness.ranking_count !==
                completeness.snapshot_trainee_count ||
            completeness.matched_trainee_count !==
                completeness.snapshot_trainee_count ||
            completeness.distinct_rank_count !==
                completeness.snapshot_trainee_count
        ) {
            throw new ConflictError(
                'A complete ranking must be saved before publishing'
            );
        }

        const competition = await publishCompetition(
            client,
            activeCompetition.id
        );

        return buildAdminState(client, competition, userId);
    });
}

export async function endCompetition(): Promise<IdleVotingState> {
    return withTransaction(async (client) => {
        const activeCompetition = await findActiveCompetitionForUpdate(client);

        if (!activeCompetition || activeCompetition.stage !== 'FINAL') {
            throw new ConflictError(
                'Competition can only be ended once the final ranking is published'
            );
        }

        await endCompetitionRepository(client, activeCompetition.id);

        return { competition: null };
    });
}

export async function getVotingState(
    user: Committee
): Promise<AdminVotingState | CommitteeVotingState> {
    const activeCompetition = await findActiveCompetition(pool);

    if (user.role === 'ADMIN') {
        if (!activeCompetition) {
            return { competition: null };
        }

        return buildAdminState(pool, activeCompetition, user.id);
    }

    if (activeCompetition) {
        return buildCommitteeState(pool, activeCompetition, user.id);
    }

    const latestCompetition = await findLatestCompetition(pool);

    if (!latestCompetition || latestCompetition.status !== 'COMPLETED') {
        return { competition: null };
    }

    return buildCommitteeState(pool, latestCompetition, user.id);
}

export async function getDisplayVotingState(): Promise<DisplayVotingState> {
    const activeCompetition = await findActiveCompetition(pool);

    if (activeCompetition) {
        return buildDisplayState(pool, activeCompetition);
    }

    const latestCompetition = await findLatestCompetition(pool);

    // After the competition ends the display keeps showing the published
    // final ranking until a new competition starts or another one is stopped.
    if (!latestCompetition || latestCompetition.status !== 'COMPLETED') {
        return { competition: null };
    }

    return buildDisplayState(pool, latestCompetition);
}
