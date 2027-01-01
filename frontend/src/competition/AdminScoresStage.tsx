import { useState } from "react";
import {
    RiBarChartHorizontalLine,
    RiLockLine,
    RiShieldCheckLine,
    RiTrophyLine,
} from "@remixicon/react";
import { ApiError } from "../api";
import { fullName } from "../lib/format";
import { type AdminCompetitionState } from "../types/voting";
import Alert from "../components/ui/Alert";
import Avatar from "../components/ui/Avatar";
import Badge from "../components/ui/Badge";
import Button from "../components/ui/Button";
import EmptyState from "../components/ui/EmptyState";
import Panel from "../components/ui/Panel";
import TraineePortrait from "./TraineePortrait";
import { useCompetition } from "./useCompetition";

interface AdminScoresStageProps {
    state: AdminCompetitionState;
}

/**
 * Read-only SCORES stage: every snapshot judge's revealed average out of 20.
 * Voting is permanently locked once this stage is reached.
 */
export default function AdminScoresStage({ state }: AdminScoresStageProps) {
    const { revealTotal } = useCompetition();
    const [revealError, setRevealError] = useState<string | null>(null);
    const [isRevealing, setIsRevealing] = useState(false);
    const trainee = state.competition.currentTrainee;

    if (!trainee) {
        return null;
    }

    const judgeById = new Map(
        state.judges.map((judge) => [judge.id, judge])
    );
    const scores = [...(state.revealedScores ?? [])].sort(
        (a, b) => b.score - a.score
    );

    async function handleRevealTotal() {
        if (isRevealing) {
            return;
        }

        setRevealError(null);
        setIsRevealing(true);

        try {
            await revealTotal();
        } catch (error: unknown) {
            setRevealError(
                error instanceof ApiError
                    ? error.message
                    : "Could not reveal the total."
            );
            setIsRevealing(false);
        }
    }

    return (
        <div className="space-y-6">
            <section
                aria-labelledby="scores-speaker-title"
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
                            <RiBarChartHorizontalLine
                                aria-hidden="true"
                                className="size-3.5"
                            />
                            Scores revealed
                        </p>
                        <h1
                            id="scores-speaker-title"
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
                    <div className="flex items-start justify-between gap-4 border-b border-neutral-100 px-5 py-5 sm:px-6">
                        <div>
                            <h2 className="font-display text-2xl font-semibold tracking-tight text-secondary-900">
                                Judge scores
                            </h2>
                            <p className="mt-1 text-sm leading-relaxed text-neutral-500">
                                Each judge’s average out of 20, rounded to the
                                nearest whole number.
                            </p>
                        </div>
                        <Badge tone="navy">
                            {scores.length} judge{scores.length === 1 ? "" : "s"}
                        </Badge>
                    </div>

                    {scores.length === 0 ? (
                        <EmptyState
                            icon={
                                <RiBarChartHorizontalLine
                                    aria-hidden="true"
                                    className="size-6"
                                />
                            }
                            title="No judge scores yet"
                            description="Scores will appear here once every judge on the panel has voted."
                        />
                    ) : (
                        <ul
                            aria-label="Scores by judge"
                            className="divide-y divide-neutral-100"
                        >
                            {scores.map((score) => {
                                const judge = judgeById.get(score.judgeId);
                                const width = `${Math.min(
                                    100,
                                    Math.max(0, (score.score / 20) * 100)
                                )}%`;

                                return (
                                    <li
                                        key={score.judgeId}
                                        className="flex items-center gap-3.5 px-5 py-4 sm:gap-4 sm:px-6"
                                    >
                                        <Avatar
                                            firstName={score.firstName}
                                            lastName={score.lastName}
                                            alt={fullName(score)}
                                        />
                                        <div className="min-w-0 flex-1">
                                            <div className="flex flex-wrap items-center gap-2">
                                                <p className="truncate font-display text-lg leading-snug font-semibold text-secondary-900">
                                                    {fullName(score)}
                                                </p>
                                                {judge?.role === "ADMIN" ? (
                                                    <Badge tone="gold">
                                                        Admin
                                                    </Badge>
                                                ) : null}
                                            </div>
                                            {judge ? (
                                                <p className="mt-0.5 truncate text-xs text-neutral-500">
                                                    @{judge.username}
                                                </p>
                                            ) : null}
                                            <div
                                                aria-hidden="true"
                                                className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-neutral-100"
                                            >
                                                <div
                                                    className="h-full rounded-full bg-primary-500"
                                                    style={{ width }}
                                                />
                                            </div>
                                        </div>
                                        <p className="shrink-0 font-display text-3xl leading-none font-semibold text-secondary-900 tabular-nums">
                                            {score.score}
                                            <span className="ml-0.5 text-sm font-medium text-neutral-500">
                                                /20
                                            </span>
                                        </p>
                                    </li>
                                );
                            })}
                        </ul>
                    )}

                    <div className="flex items-start gap-2 border-t border-neutral-100 bg-neutral-50/70 px-5 py-3.5 text-xs text-neutral-500 sm:px-6">
                        <RiShieldCheckLine
                            aria-hidden="true"
                            className="mt-0.5 size-4 shrink-0"
                        />
                        Revealed scores are final. Judges can no longer submit
                        or change their votes.
                    </div>
                </Panel>

                <div className="space-y-6">
                    <Panel className="overflow-hidden">
                        <div className="border-b border-neutral-100 px-5 py-5 sm:px-6">
                            <h2 className="font-display text-2xl font-semibold tracking-tight text-secondary-900">
                                Voting is locked
                            </h2>
                            <p className="mt-1 text-sm leading-relaxed text-neutral-500">
                                Every judge on the panel has submitted, and the
                                scores are now live on the main screen.
                            </p>
                        </div>
                        <div className="flex items-start gap-3.5 p-5 sm:p-6">
                            <span className="grid size-11 shrink-0 place-items-center rounded-full bg-secondary-100 text-secondary-800">
                                <RiLockLine
                                    aria-hidden="true"
                                    className="size-5"
                                />
                            </span>
                            <div className="min-w-0">
                                <p className="text-sm font-medium text-neutral-900">
                                    Votes can no longer be edited
                                </p>
                                <p className="mt-1 text-sm leading-relaxed text-neutral-600">
                                    The voting forms are closed for{" "}
                                    {trainee.firstName}. Both you and the
                                    committee now see the revealed result only.
                                </p>
                            </div>
                        </div>
                    </Panel>

                    <Panel className="overflow-hidden border-primary-200 bg-primary-50">
                        <div className="p-5 sm:p-6">
                            <Badge tone="gold">Up next</Badge>
                            <h2 className="mt-3 font-display text-2xl font-semibold tracking-tight text-secondary-900">
                                Reveal the total
                            </h2>
                            <p className="mt-2 text-sm leading-relaxed text-primary-900/80">
                                When the room is ready, the combined result out
                                of 100 will be shown on the main screen.
                            </p>
                            {revealError ? (
                                <div className="mt-4">
                                    <Alert
                                        tone="error"
                                        title="Couldn’t reveal the total"
                                    >
                                        {revealError}
                                    </Alert>
                                </div>
                            ) : null}
                            <Button
                                className="mt-4 w-full"
                                onClick={() => {
                                    void handleRevealTotal();
                                }}
                                disabled={isRevealing}
                            >
                                <RiTrophyLine
                                    aria-hidden="true"
                                    className="size-4"
                                />
                                {isRevealing ? "Revealing…" : "Show total"}
                            </Button>
                        </div>
                    </Panel>
                </div>
            </div>
        </div>
    );
}
