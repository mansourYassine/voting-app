import { useState } from "react";
import { useNavigate } from "react-router";
import {
    RiCheckboxCircleLine,
    RiEditLine,
    RiHourglassLine,
    RiLockLine,
    RiLogoutBoxRLine,
} from "@remixicon/react";
import { useAuth } from "../../auth/useAuth";
import ConnectionBadge from "../../competition/ConnectionBadge";
import CompetitionLoadingScreen from "../../competition/CompetitionLoadingScreen";
import TraineePortrait from "../../competition/TraineePortrait";
import { useCompetition } from "../../competition/useCompetition";
import VotingForm from "../../competition/VotingForm";
import { fullName } from "../../lib/format";
import { roundedAverage } from "../../lib/scoring";
import {
    type CommitteeCompetitionState,
    type CompetitionStage,
    type SubmitVoteInput,
} from "../../types/voting";
import BrandMark from "../../components/layout/BrandMark";
import Alert from "../../components/ui/Alert";
import Avatar from "../../components/ui/Avatar";
import Badge from "../../components/ui/Badge";
import Button from "../../components/ui/Button";
import Panel from "../../components/ui/Panel";

const STAGE_LABELS: Record<CompetitionStage, string> = {
    WAITING: "Waiting",
    VOTING: "Voting open",
    SCORES: "Scores revealed",
    TOTAL: "Total revealed",
    DELIBERATION: "Deliberation",
    FINAL: "Final ranking",
};

export default function CommitteeHomePage() {
    const { user, logout } = useAuth();
    const { state, status, error, reconnect, submitVote } = useCompetition();
    const navigate = useNavigate();
    const [isLoggingOut, setIsLoggingOut] = useState(false);
    const [editingKey, setEditingKey] = useState<string | null>(null);

    const activeState =
        state !== null && state.competition !== null
            ? (state as CommitteeCompetitionState)
            : null;
    const stage = activeState?.competition.stage ?? null;
    const currentTraineeId =
        activeState?.competition.currentTrainee?.id ?? null;
    const viewKey = `${stage ?? "none"}-${currentTraineeId ?? "none"}`;
    const isEditing = editingKey === viewKey;

    if (!user) {
        return null;
    }

    async function handleLogout() {
        if (isLoggingOut) {
            return;
        }

        setIsLoggingOut(true);
        await logout();
        navigate("/login", { replace: true });
    }

    async function handleSubmitVote(input: SubmitVoteInput) {
        await submitVote(input);
        setEditingKey(null);
    }

    const header = (
        <header className="bg-secondary-950 px-4 py-4 sm:px-8">
            <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 sm:gap-4">
                <div className="flex items-center gap-3">
                    <BrandMark compact />
                    <ConnectionBadge status={status} />
                </div>

                <div className="flex items-center gap-3">
                    <div className="hidden text-right sm:block">
                        <p className="text-sm font-medium text-white">
                            {fullName(user)}
                        </p>
                        <p className="text-xs text-secondary-300">
                            Committee member
                        </p>
                    </div>
                    <Avatar
                        firstName={user.firstName}
                        lastName={user.lastName}
                        size="sm"
                    />
                    <Button
                        variant="ghost"
                        size="sm"
                        className="text-secondary-200 hover:bg-white/10 hover:text-white"
                        onClick={() => {
                            void handleLogout();
                        }}
                        disabled={isLoggingOut}
                    >
                        <RiLogoutBoxRLine
                            aria-hidden="true"
                            className="size-4"
                        />
                        <span className="hidden sm:inline">
                            {isLoggingOut ? "Signing out…" : "Sign out"}
                        </span>
                        <span className="sr-only sm:hidden">
                            {isLoggingOut ? "Signing out…" : "Sign out"}
                        </span>
                    </Button>
                </div>
            </div>
        </header>
    );

    if (state === null) {
        return (
            <CompetitionLoadingScreen
                status={status}
                error={error}
                onRetry={reconnect}
                message="Joining the competition…"
            />
        );
    }

    const isWaiting = activeState === null || stage === "WAITING";
    const isVoting =
        activeState !== null &&
        stage === "VOTING" &&
        activeState.competition.currentTrainee !== null;
    const isLocked = activeState !== null && (stage === "SCORES" || stage === "TOTAL");
    const isDone =
        activeState !== null &&
        (stage === "DELIBERATION" || stage === "FINAL");

    return (
        <div className="min-h-dvh bg-neutral-100">
            {header}

            <main className="mx-auto flex max-w-3xl flex-col items-center px-4 py-10 text-center sm:px-6 sm:py-14">
                <div className="w-full space-y-4 text-left">
                    {status === "reconnecting" ? (
                        <Alert tone="warning" title="Live updates paused">
                            Reconnecting to the competition server…
                        </Alert>
                    ) : null}

                    {error && status !== "reconnecting" ? (
                        <Alert tone="error" title="Live connection issue">
                            <p>{error}</p>
                            <Button
                                variant="secondary"
                                size="sm"
                                className="mt-3"
                                onClick={reconnect}
                            >
                                Try again
                            </Button>
                        </Alert>
                    ) : null}
                </div>

                {isWaiting ? (
                    <div className="flex flex-col items-center py-10">
                        <div className="grid size-16 place-items-center rounded-full bg-primary-100 text-primary-800">
                            <RiHourglassLine
                                aria-hidden="true"
                                className="size-7"
                            />
                        </div>
                        <Badge tone="navy" className="mt-5">
                            Waiting
                        </Badge>
                        <h1 className="mt-3 font-display text-3xl font-semibold tracking-tight text-secondary-900 sm:text-4xl">
                            Wait for the admin to choose a trainee
                        </h1>
                        <p className="mt-3 max-w-md text-sm leading-relaxed text-neutral-600">
                            Keep this page open. It updates automatically as
                            soon as the next speaker is announced.
                        </p>
                    </div>
                ) : isVoting &&
                  activeState !== null &&
                  activeState.competition.currentTrainee ? (
                    <CommitteeVotingView
                        state={activeState}
                        isEditing={isEditing}
                        onEdit={() => setEditingKey(viewKey)}
                        onCancelEdit={() => setEditingKey(null)}
                        onSubmit={handleSubmitVote}
                    />
                ) : isLocked ? (
                    <CommitteeLockedView
                        traineeName={
                            activeState.competition.currentTrainee
                                ? fullName(
                                      activeState.competition.currentTrainee
                                  )
                                : null
                        }
                    />
                ) : isDone ? (
                    <CommitteeDoneView
                        isFinal={activeState.competition.stage === "FINAL"}
                    />
                ) : (
                    <div className="flex flex-col items-center py-10">
                        <Badge tone="gold">
                            {STAGE_LABELS[activeState.competition.stage]}
                        </Badge>
                        <h1 className="mt-4 font-display text-3xl font-semibold tracking-tight text-secondary-900 sm:text-4xl">
                            {activeState.competition.currentTrainee
                                ? fullName(
                                      activeState.competition.currentTrainee
                                  )
                                : "Get ready"}
                        </h1>
                        <p className="mt-3 max-w-md text-sm leading-relaxed text-neutral-600">
                            The live voting view for this stage will appear
                            here.
                        </p>
                    </div>
                )}
            </main>
        </div>
    );
}

function CommitteeLockedView({ traineeName }: { traineeName: string | null }) {
    return (
        <div className="flex flex-col items-center py-10">
            <div className="grid size-16 place-items-center rounded-full bg-secondary-100 text-secondary-800">
                <RiLockLine aria-hidden="true" className="size-7" />
            </div>
            <Badge tone="navy" className="mt-5">
                Voting closed
            </Badge>
            <h1 className="mt-3 max-w-lg font-display text-3xl font-semibold tracking-tight text-secondary-900 sm:text-4xl">
                Votes are locked — waiting for the next speaker
            </h1>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-neutral-600">
                {traineeName
                    ? `The scores for ${traineeName} have been revealed. `
                    : "The scores have been revealed. "}
                Your vote can no longer be edited. Keep this page open; the
                next speaker will appear here when voting opens again.
            </p>
        </div>
    );
}

function CommitteeDoneView({ isFinal }: { isFinal: boolean }) {
    return (
        <div className="flex flex-col items-center py-10">
            <div className="grid size-16 place-items-center rounded-full bg-success-light text-success-dark">
                <RiCheckboxCircleLine
                    aria-hidden="true"
                    className="size-8"
                />
            </div>
            <Badge tone="success" className="mt-5">
                {isFinal ? "Competition complete" : "Deliberation"}
            </Badge>
            <h1 className="mt-3 max-w-lg font-display text-3xl font-semibold tracking-tight text-secondary-900 sm:text-4xl">
                You’re done
            </h1>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-neutral-600">
                {isFinal
                    ? "The final ranking has been published on the main screen. Thank you for serving on the committee."
                    : "Every vote is in and locked. The committee is now deliberating on the final ranking. Thank you for serving on the committee; the results will be announced on the main screen."}
            </p>
        </div>
    );
}

interface CommitteeVotingViewProps {
    state: CommitteeCompetitionState;
    isEditing: boolean;
    onEdit: () => void;
    onCancelEdit: () => void;
    onSubmit: (input: SubmitVoteInput) => Promise<void>;
}

function CommitteeVotingView({
    state,
    isEditing,
    onEdit,
    onCancelEdit,
    onSubmit,
}: CommitteeVotingViewProps) {
    const trainee = state.competition.currentTrainee;

    if (!trainee) {
        return null;
    }

    const hasVoted = state.hasVoted && state.ownVote !== null;
    const showConfirmation = hasVoted && !isEditing;
    const average = state.ownVote
        ? roundedAverage(state.ownVote.scores.map((score) => score.points))
        : null;

    return (
        <div className="w-full space-y-5 text-left">
            <Panel className="overflow-hidden">
                <div className="flex items-center gap-4 p-5 sm:gap-5 sm:p-6">
                    <TraineePortrait
                        firstName={trainee.firstName}
                        lastName={trainee.lastName}
                        photoUrl={trainee.photoUrl}
                        alt={fullName(trainee)}
                        className="size-20 rounded-2xl text-2xl ring-1 ring-neutral-200 sm:size-24 sm:text-3xl"
                    />
                    <div className="min-w-0">
                        <Badge tone="gold">Voting open</Badge>
                        <h1 className="mt-2 font-display text-2xl leading-tight font-semibold tracking-tight text-secondary-900 sm:text-3xl">
                            {fullName(trainee)}
                        </h1>
                        <p className="mt-1 text-sm text-neutral-700 sm:text-base">
                            {trainee.fieldOfStudy}
                        </p>
                        <p className="mt-0.5 text-xs text-neutral-500 sm:text-sm">
                            {trainee.pole} · {trainee.academicYear}
                        </p>
                    </div>
                </div>
            </Panel>

            {showConfirmation ? (
                <Panel className="px-6 py-8 text-center sm:px-8">
                    <div className="mx-auto grid size-14 place-items-center rounded-full bg-success-light text-success-dark">
                        <RiCheckboxCircleLine
                            aria-hidden="true"
                            className="size-8"
                        />
                    </div>
                    <h2 className="mt-4 font-display text-2xl font-semibold tracking-tight text-secondary-900">
                        Vote recorded
                    </h2>
                    <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-neutral-600">
                        Your scores for {trainee.firstName} have been saved. You
                        can still edit your vote until the admin reveals the
                        scores.
                    </p>
                    {average !== null ? (
                        <p className="mt-4 text-sm text-neutral-600">
                            Your average{" "}
                            <span className="font-display text-2xl font-semibold text-secondary-900">
                                {average}/20
                            </span>
                        </p>
                    ) : null}
                    <div className="mt-6 flex justify-center">
                        <Button variant="secondary" onClick={onEdit}>
                            <RiEditLine
                                aria-hidden="true"
                                className="size-4"
                            />
                            Edit vote
                        </Button>
                    </div>
                </Panel>
            ) : (
                <Panel className="overflow-hidden">
                    <div className="border-b border-neutral-100 px-5 py-5 sm:px-6">
                        <h2 className="font-display text-2xl font-semibold tracking-tight text-secondary-900">
                            {hasVoted ? "Edit your vote" : "Your vote"}
                        </h2>
                        <p className="mt-1 text-sm leading-relaxed text-neutral-500">
                            Score each criterion with a whole number from 0 to
                            20. Your vote stays private until the scores are
                            revealed.
                        </p>
                    </div>
                    <div className="p-5 sm:p-6">
                        <VotingForm
                            key={`${trainee.id}-${state.ownVote?.updatedAt ?? "new"}`}
                            criteria={state.criteria}
                            initialVote={state.ownVote}
                            submitLabel={
                                hasVoted ? "Update vote" : "Submit vote"
                            }
                            onSubmit={onSubmit}
                            onCancel={isEditing ? onCancelEdit : undefined}
                        />
                    </div>
                </Panel>
            )}
        </div>
    );
}
