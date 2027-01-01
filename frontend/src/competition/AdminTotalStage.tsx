import { useState } from "react";
import {
    RiBarChartHorizontalLine,
    RiPlayCircleLine,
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
import Panel from "../components/ui/Panel";
import TraineePortrait from "./TraineePortrait";
import { useCompetition } from "./useCompetition";

interface AdminTotalStageProps {
    state: AdminCompetitionState;
}

/**
 * Read-only TOTAL stage: the current speaker's combined score out of 100
 * alongside the already revealed per-judge averages.
 */
export default function AdminTotalStage({ state }: AdminTotalStageProps) {
    const { nextTrainee } = useCompetition();
    const [nextError, setNextError] = useState<string | null>(null);
    const [isAdvancing, setIsAdvancing] = useState(false);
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
    const total = state.total;
    const completedCount = state.trainees.filter(
        (snapshotTrainee) => snapshotTrainee.completed
    ).length;
    const remainingAfter =
        state.trainees.length - completedCount - 1;

    async function handleNextTrainee() {
        if (isAdvancing) {
            return;
        }

        setNextError(null);
        setIsAdvancing(true);

        try {
            await nextTrainee();
        } catch (error: unknown) {
            setNextError(
                error instanceof ApiError
                    ? error.message
                    : "Could not move on to the next speaker."
            );
            setIsAdvancing(false);
        }
    }

    return (
        <div className="space-y-6">
            <section
                aria-labelledby="total-speaker-title"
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
                            <RiTrophyLine
                                aria-hidden="true"
                                className="size-3.5"
                            />
                            Total revealed
                        </p>
                        <h1
                            id="total-speaker-title"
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

            <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)]">
                <div className="space-y-6">
                    <Panel className="overflow-hidden border-primary-200 bg-primary-50">
                        <div className="p-5 sm:p-6">
                            <Badge tone="gold">Official total</Badge>
                            <p className="mt-4 text-sm font-medium tracking-wide text-primary-900/80 uppercase">
                                Combined result
                            </p>
                            <p className="mt-2 flex items-baseline gap-2 font-display text-7xl leading-none font-semibold tracking-tight text-secondary-900 tabular-nums sm:text-8xl">
                                {total ?? "—"}
                                <span className="text-2xl font-medium text-neutral-600 sm:text-3xl">
                                    /100
                                </span>
                            </p>
                            <p className="mt-4 text-sm leading-relaxed text-primary-900/80">
                                The combined average of every judge on the
                                panel, rounded to the nearest whole number.
                            </p>
                        </div>
                        <div className="flex items-start gap-2 border-t border-primary-200/70 px-5 py-3.5 text-xs text-primary-900/70 sm:px-6">
                            <RiShieldCheckLine
                                aria-hidden="true"
                                className="mt-0.5 size-4 shrink-0"
                            />
                            The total is now live on the main screen.
                        </div>
                    </Panel>

                    <Panel className="overflow-hidden">
                        <div className="border-b border-neutral-100 px-5 py-5 sm:px-6">
                            <h2 className="font-display text-2xl font-semibold tracking-tight text-secondary-900">
                                Next speaker
                            </h2>
                            <p className="mt-1 text-sm leading-relaxed text-neutral-500">
                                {remainingAfter === 0
                                    ? "This was the last speaker. Return to the lobby to start the deliberation."
                                    : `${remainingAfter} speaker${
                                          remainingAfter === 1 ? "" : "s"
                                      } still waiting after this one. Move on when the room is ready.`}
                            </p>
                        </div>
                        <div className="space-y-4 p-5 sm:p-6">
                            {nextError ? (
                                <Alert
                                    tone="error"
                                    title="Couldn’t move to the next speaker"
                                >
                                    {nextError}
                                </Alert>
                            ) : null}

                            <Button
                                className="w-full"
                                onClick={() => {
                                    void handleNextTrainee();
                                }}
                                disabled={isAdvancing}
                            >
                                <RiPlayCircleLine
                                    aria-hidden="true"
                                    className="size-4"
                                />
                                {isAdvancing ? "Returning to lobby…" : "Next trainee"}
                            </Button>
                        </div>
                    </Panel>
                </div>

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
                        <p className="px-5 py-6 text-sm text-neutral-600 sm:px-6">
                            No judge scores were recorded for this speaker.
                        </p>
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
                        <RiBarChartHorizontalLine
                            aria-hidden="true"
                            className="mt-0.5 size-4 shrink-0"
                        />
                        Per-judge scores stay visible alongside the total for
                        this speaker.
                    </div>
                </Panel>
            </div>
        </div>
    );
}
