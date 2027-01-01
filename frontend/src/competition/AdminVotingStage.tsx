import { useState } from "react";
import {
    RiCheckLine,
    RiEyeLine,
    RiShieldCheckLine,
    RiTeamLine,
} from "@remixicon/react";
import { ApiError } from "../api";
import { fullName } from "../lib/format";
import { type AdminCompetitionState } from "../types/voting";
import Alert from "../components/ui/Alert";
import Avatar from "../components/ui/Avatar";
import Badge from "../components/ui/Badge";
import Button from "../components/ui/Button";
import Panel from "../components/ui/Panel";
import TraineePortrait from "./TraineePortrait";
import { useCompetition } from "./useCompetition";
import VotingForm from "./VotingForm";

interface AdminVotingStageProps {
    state: AdminCompetitionState;
}

export default function AdminVotingStage({ state }: AdminVotingStageProps) {
    const { submitVote, revealScores } = useCompetition();
    const [revealError, setRevealError] = useState<string | null>(null);
    const [isRevealing, setIsRevealing] = useState(false);
    const trainee = state.competition.currentTrainee;

    if (!trainee) {
        return null;
    }

    const votedCount = state.judges.filter((judge) => judge.hasVoted).length;
    const missingCount = state.judges.length - votedCount;
    const allVoted = state.judges.length > 0 && missingCount === 0;
    const hasOwnVote = state.ownVote !== null;

    async function handleRevealScores() {
        if (isRevealing) {
            return;
        }

        setRevealError(null);
        setIsRevealing(true);

        try {
            await revealScores();
        } catch (error: unknown) {
            setRevealError(
                error instanceof ApiError
                    ? error.message
                    : "Could not reveal the scores."
            );
            setIsRevealing(false);
        }
    }

    return (
        <div className="space-y-6">
            <section
                aria-labelledby="current-speaker-title"
                className="relative overflow-hidden rounded-3xl bg-secondary-950 px-6 py-7 sm:px-9 sm:py-9"
            >
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -top-24 -right-16 size-72 rounded-full bg-primary-500/10 blur-3xl"
                />
                <div className="relative flex flex-col items-start gap-5 sm:flex-row sm:items-center sm:gap-7">
                    <TraineePortrait
                        firstName={trainee.firstName}
                        lastName={trainee.lastName}
                        photoUrl={trainee.photoUrl}
                        alt={fullName(trainee)}
                        className="size-24 rounded-2xl text-3xl ring-2 ring-white/15 sm:size-32 sm:text-4xl"
                    />
                    <div className="min-w-0">
                        <p className="inline-flex items-center gap-2 rounded-full border border-primary-400/30 bg-primary-500/10 px-3 py-1 text-xs font-medium text-primary-200">
                            <span
                                aria-hidden="true"
                                className="size-1.5 rounded-full bg-primary-400"
                            />
                            Voting open
                        </p>
                        <h1
                            id="current-speaker-title"
                            className="mt-3 font-display text-4xl leading-[1.05] font-semibold tracking-tight text-white sm:text-5xl"
                        >
                            {fullName(trainee)}
                        </h1>
                        <p className="mt-2 text-base text-secondary-100 sm:text-lg">
                            {trainee.fieldOfStudy}
                        </p>
                        <p className="mt-1 text-sm text-secondary-300">
                            {trainee.pole} · {trainee.academicYear}
                        </p>
                    </div>
                </div>
            </section>

            <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)]">
                <Panel className="overflow-hidden">
                    <div className="border-b border-neutral-100 px-5 py-5 sm:px-6">
                        <h2 className="font-display text-2xl font-semibold tracking-tight text-secondary-900">
                            Your vote
                        </h2>
                        <p className="mt-1 text-sm leading-relaxed text-neutral-500">
                            You vote as a judge too. Your scores stay private
                            until the admin reveals them, and you can update
                            them while voting is open.
                        </p>
                    </div>
                    <div className="space-y-5 p-5 sm:p-6">
                        {hasOwnVote ? (
                            <Alert tone="success" title="Your vote is recorded">
                                You can still update your scores until the
                                scores are revealed.
                            </Alert>
                        ) : null}

                        <VotingForm
                            key={`${trainee.id}-${state.ownVote?.updatedAt ?? "new"}`}
                            criteria={state.criteria}
                            initialVote={state.ownVote}
                            submitLabel={
                                hasOwnVote ? "Update vote" : "Submit vote"
                            }
                            onSubmit={submitVote}
                        />
                    </div>
                </Panel>

                <div className="space-y-6">
                    <Panel className="overflow-hidden">
                        <div className="flex items-start justify-between gap-4 border-b border-neutral-100 px-5 py-5 sm:px-6">
                            <div>
                                <h2 className="font-display text-2xl font-semibold tracking-tight text-secondary-900">
                                    Live voters
                                </h2>
                                <p className="mt-1 text-sm leading-relaxed text-neutral-500">
                                    Updates automatically as judges submit.
                                </p>
                            </div>
                            <Badge tone={allVoted ? "success" : "navy"}>
                                {votedCount}/{state.judges.length} voted
                            </Badge>
                        </div>

                        {state.judges.length === 0 ? (
                            <p className="px-5 py-6 text-sm text-neutral-600 sm:px-6">
                                No judges were snapshotted for this competition.
                            </p>
                        ) : (
                            <ul className="divide-y divide-neutral-100">
                                {state.judges.map((judge) => (
                                    <li
                                        key={judge.id}
                                        className="flex items-center gap-3 px-5 py-3 sm:px-6"
                                    >
                                        <Avatar
                                            firstName={judge.firstName}
                                            lastName={judge.lastName}
                                            size="sm"
                                        />
                                        <div className="min-w-0 flex-1">
                                            <p className="flex items-center gap-2 truncate text-sm font-medium text-neutral-900">
                                                {fullName(judge)}
                                                {judge.role === "ADMIN" ? (
                                                    <Badge tone="gold">
                                                        Admin
                                                    </Badge>
                                                ) : null}
                                            </p>
                                            <p className="truncate text-xs text-neutral-500">
                                                @{judge.username}
                                            </p>
                                        </div>
                                        <Badge
                                            tone={
                                                judge.hasVoted
                                                    ? "success"
                                                    : "neutral"
                                            }
                                        >
                                            {judge.hasVoted ? (
                                                <span className="inline-flex items-center gap-1">
                                                    <RiCheckLine
                                                        aria-hidden="true"
                                                        className="size-3.5"
                                                    />
                                                    Voted
                                                </span>
                                            ) : (
                                                "Waiting"
                                            )}
                                        </Badge>
                                    </li>
                                ))}
                            </ul>
                        )}

                        <div className="flex items-start gap-2 border-t border-neutral-100 bg-neutral-50/70 px-5 py-3.5 text-xs text-neutral-500 sm:px-6">
                            <RiShieldCheckLine
                                aria-hidden="true"
                                className="mt-0.5 size-4 shrink-0"
                            />
                            Score values stay hidden for every judge until you
                            reveal them.
                        </div>
                    </Panel>

                    <Panel className="overflow-hidden">
                        <div className="border-b border-neutral-100 px-5 py-5 sm:px-6">
                            <h2 className="font-display text-2xl font-semibold tracking-tight text-secondary-900">
                                Reveal scores
                            </h2>
                            <p className="mt-1 text-sm leading-relaxed text-neutral-500">
                                {allVoted
                                    ? "Every judge has voted. Reveal the scores when the room is ready."
                                    : `${missingCount} judge${
                                          missingCount === 1 ? "" : "s"
                                      } still ${
                                          missingCount === 1
                                              ? "hasn’t"
                                              : "haven’t"
                                      } voted. All judges must submit before scores can be shown.`}
                            </p>
                        </div>
                        <div className="space-y-4 p-5 sm:p-6">
                            {missingCount > 0 ? (
                                <div className="flex items-start gap-2 rounded-xl border border-neutral-200 bg-neutral-50 px-3.5 py-3 text-sm text-neutral-600">
                                    <RiTeamLine
                                        aria-hidden="true"
                                        className="mt-0.5 size-4 shrink-0"
                                    />
                                    Showing scores stays locked until everyone
                                    on the panel has voted.
                                </div>
                            ) : null}

                            {revealError ? (
                                <Alert tone="error" title="Couldn’t reveal scores">
                                    {revealError}
                                </Alert>
                            ) : null}

                            <Button
                                className="w-full"
                                onClick={() => {
                                    void handleRevealScores();
                                }}
                                disabled={!allVoted || isRevealing}
                            >
                                <RiEyeLine
                                    aria-hidden="true"
                                    className="size-4"
                                />
                                {isRevealing ? "Revealing…" : "Show scores"}
                            </Button>
                        </div>
                    </Panel>
                </div>
            </div>
        </div>
    );
}
