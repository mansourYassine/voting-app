import { useState } from "react";
import { useNavigate } from "react-router";
import {
    RiCheckboxCircleLine,
    RiLockLine,
    RiStopCircleLine,
    RiTrophyLine,
} from "@remixicon/react";
import { ApiError } from "../api";
import { fullName } from "../lib/format";
import { type AdminCompetitionState } from "../types/voting";
import Alert from "../components/ui/Alert";
import Avatar from "../components/ui/Avatar";
import Badge from "../components/ui/Badge";
import Button from "../components/ui/Button";
import Dialog from "../components/ui/Dialog";
import Panel from "../components/ui/Panel";
import { useCompetition } from "./useCompetition";

interface AdminFinalStageProps {
    state: AdminCompetitionState;
}

/**
 * FINAL dashboard stage: the ranking is published and frozen on the main
 * screen while the admin waits to close out the competition.
 */
export default function AdminFinalStage({ state }: AdminFinalStageProps) {
    const navigate = useNavigate();
    const { endCompetition } = useCompetition();
    const [endDialogOpen, setEndDialogOpen] = useState(false);
    const [endError, setEndError] = useState<string | null>(null);
    const [isEnding, setIsEnding] = useState(false);
    const ranking = state.ranking ?? [];

    function openEndDialog() {
        setEndError(null);
        setEndDialogOpen(true);
    }

    function closeEndDialog() {
        if (isEnding) {
            return;
        }

        setEndDialogOpen(false);
        setEndError(null);
    }

    async function handleEndCompetition() {
        if (isEnding) {
            return;
        }

        setEndError(null);
        setIsEnding(true);

        try {
            await endCompetition();
            setEndDialogOpen(false);
            navigate("/admin", { replace: true });
        } catch (error: unknown) {
            setEndError(
                error instanceof ApiError
                    ? error.message
                    : "Could not end the competition."
            );
            setIsEnding(false);
        }
    }

    return (
        <div className="space-y-6">
            <section
                aria-labelledby="final-stage-title"
                className="relative overflow-hidden rounded-3xl bg-secondary-950 px-6 py-8 sm:px-9 sm:py-10 lg:px-11 lg:py-12"
            >
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -top-24 -right-16 size-72 rounded-full bg-primary-500/10 blur-3xl"
                />
                <div className="relative max-w-2xl">
                    <p className="inline-flex items-center gap-2 rounded-full border border-primary-400/30 bg-primary-500/10 px-3 py-1 text-xs font-medium text-primary-200">
                        <RiTrophyLine
                            aria-hidden="true"
                            className="size-3.5"
                        />
                        Final ranking published
                    </p>
                    <h1
                        id="final-stage-title"
                        className="mt-5 font-display text-4xl leading-[1.04] font-semibold tracking-tight text-white sm:text-5xl"
                    >
                        The winners are live.
                    </h1>
                    <p className="mt-4 max-w-lg text-sm leading-relaxed text-secondary-200 sm:text-base">
                        The official ranking is locked and playing on the main
                        screen: the top-three podium intro first, then the full
                        ordered list. The audience now sees the final result.
                    </p>
                    <p className="mt-6 text-sm text-secondary-300">
                        {ranking.length} speaker
                        {ranking.length === 1 ? "" : "s"} ranked · published
                        results are read-only.
                    </p>
                </div>
            </section>

            <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
                <Panel className="overflow-hidden border-primary-200 bg-primary-50">
                    <div className="p-5 sm:p-6">
                        <Badge tone="success">
                            <RiCheckboxCircleLine
                                aria-hidden="true"
                                className="mr-1 size-3.5"
                            />
                            Competition shown
                        </Badge>
                        <h2 className="mt-3 font-display text-2xl font-semibold tracking-tight text-secondary-900">
                            The final ranking is public
                        </h2>
                        <p className="mt-2 text-sm leading-relaxed text-primary-900/80">
                            Committee members see their completion screen and
                            the main display keeps the winners on screen.
                            Ending the competition closes this session and
                            unlocks the admin setup.
                        </p>
                        <Button
                            className="mt-5 w-full"
                            onClick={openEndDialog}
                        >
                            <RiStopCircleLine
                                aria-hidden="true"
                                className="size-4"
                            />
                            End competition
                        </Button>
                    </div>
                    <div className="flex items-start gap-2 border-t border-primary-200/70 px-5 py-3.5 text-xs text-primary-900/70 sm:px-6">
                        <RiLockLine
                            aria-hidden="true"
                            className="mt-0.5 size-4 shrink-0"
                        />
                        The ranking is frozen after publishing. After ending,
                        the display keeps this final ranking until a new
                        competition starts.
                    </div>
                </Panel>

                <Panel className="overflow-hidden">
                    <div className="flex items-start justify-between gap-4 border-b border-neutral-100 px-5 py-5 sm:px-6">
                        <div>
                            <h2 className="font-display text-2xl font-semibold tracking-tight text-secondary-900">
                                Official ranking preview
                            </h2>
                            <p className="mt-1 text-sm leading-relaxed text-neutral-500">
                                Exactly as shown on the main screen. Totals are
                                rounded for display.
                            </p>
                        </div>
                        <Badge tone="success">Published</Badge>
                    </div>

                    {ranking.length === 0 ? (
                        <p className="px-5 py-6 text-sm text-neutral-600 sm:px-6">
                            No published ranking is available for this
                            competition.
                        </p>
                    ) : (
                        <ol
                            aria-label="Published final ranking"
                            className="divide-y divide-neutral-100"
                        >
                            {ranking.map((entry) => (
                                <li
                                    key={entry.trainee.id}
                                    className={
                                        entry.rank <= 3
                                            ? "flex items-center gap-3.5 bg-primary-50/50 px-5 py-4 sm:gap-4 sm:px-6"
                                            : "flex items-center gap-3.5 px-5 py-4 sm:gap-4 sm:px-6"
                                    }
                                >
                                    <span
                                        aria-label={`Rank ${entry.rank}`}
                                        className={
                                            entry.rank <= 3
                                                ? "grid size-9 shrink-0 place-items-center rounded-xl bg-primary-100 font-display text-base font-semibold text-primary-900 tabular-nums"
                                                : "grid size-9 shrink-0 place-items-center rounded-xl bg-neutral-100 font-display text-base font-semibold text-neutral-600 tabular-nums"
                                        }
                                    >
                                        {entry.rank}
                                    </span>
                                    <Avatar
                                        firstName={entry.trainee.firstName}
                                        lastName={entry.trainee.lastName}
                                        photoUrl={entry.trainee.photoUrl}
                                        alt={fullName(entry.trainee)}
                                        size="lg"
                                    />
                                    <div className="min-w-0 flex-1">
                                        <p className="truncate font-display text-lg leading-snug font-semibold text-secondary-900">
                                            {fullName(entry.trainee)}
                                        </p>
                                        <p className="mt-0.5 truncate text-sm text-neutral-600">
                                            {entry.trainee.fieldOfStudy}
                                        </p>
                                    </div>
                                    <p className="shrink-0 font-display text-2xl leading-none font-semibold text-secondary-900 tabular-nums">
                                        {entry.total}
                                        <span className="ml-0.5 text-xs font-medium text-neutral-500">
                                            /100
                                        </span>
                                    </p>
                                </li>
                            ))}
                        </ol>
                    )}
                </Panel>
            </div>

            <Dialog
                open={endDialogOpen}
                title="End the competition?"
                description="Ending closes this competition for the committee and unlocks the admin setup for a new event. The record is preserved and the display keeps the published ranking until a new competition starts."
                onClose={closeEndDialog}
            >
                <div className="mt-5 space-y-4">
                    {endError ? (
                        <Alert tone="error" title="Couldn’t end the competition">
                            {endError}
                        </Alert>
                    ) : null}

                    <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                        <Button
                            variant="secondary"
                            onClick={closeEndDialog}
                            disabled={isEnding}
                        >
                            Cancel
                        </Button>
                        <Button
                            onClick={() => {
                                void handleEndCompetition();
                            }}
                            disabled={isEnding}
                        >
                            <RiStopCircleLine
                                aria-hidden="true"
                                className="size-4"
                            />
                            {isEnding ? "Ending…" : "End competition"}
                        </Button>
                    </div>
                </div>
            </Dialog>
        </div>
    );
}
