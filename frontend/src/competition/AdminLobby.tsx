import { useState } from "react";
import {
    RiHourglassLine,
    RiPlayCircleLine,
    RiTeamLine,
    RiUserLine,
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
import { useCompetition } from "./useCompetition";

interface AdminLobbyProps {
    state: AdminCompetitionState;
}

export default function AdminLobby({ state }: AdminLobbyProps) {
    const { openTrainee, startDeliberation } = useCompetition();
    const [pendingTraineeId, setPendingTraineeId] = useState<number | null>(null);
    const [openError, setOpenError] = useState<string | null>(null);
    const [deliberationError, setDeliberationError] = useState<string | null>(null);
    const [isStartingDeliberation, setIsStartingDeliberation] = useState(false);
    const completedCount = state.trainees.filter(
        (trainee) => trainee.completed
    ).length;
    const remainingCount = state.trainees.length - completedCount;
    const canStartDeliberation =
        state.trainees.length > 0 && remainingCount === 0;

    async function handleOpen(traineeId: number) {
        if (pendingTraineeId !== null) {
            return;
        }

        setOpenError(null);
        setPendingTraineeId(traineeId);

        try {
            await openTrainee(traineeId);
        } catch (error: unknown) {
            setOpenError(
                error instanceof ApiError
                    ? error.message
                    : "Could not open voting for this speaker."
            );
            setPendingTraineeId(null);
        }
    }

    async function handleStartDeliberation() {
        if (isStartingDeliberation) {
            return;
        }

        setDeliberationError(null);
        setIsStartingDeliberation(true);

        try {
            await startDeliberation();
        } catch (error: unknown) {
            setDeliberationError(
                error instanceof ApiError
                    ? error.message
                    : "Could not start the deliberation."
            );
            setIsStartingDeliberation(false);
        }
    }

    const heroMessage =
        state.trainees.length === 0
            ? "No speakers were added before the competition started."
            : remainingCount === 0
              ? "Every speaker has completed. Get ready for the final step."
              : completedCount === 0
                ? "The competition is live. Open the first speaker when the room is ready."
                : `${completedCount} speaker${
                      completedCount === 1 ? "" : "s"
                  } completed. Choose the next speaker when the room is ready.`;

    return (
        <div className="space-y-6">
            {openError ? (
                <Alert tone="error" title="Couldn’t open voting">
                    {openError}
                </Alert>
            ) : null}

            <section
                aria-labelledby="lobby-title"
                className="relative overflow-hidden rounded-3xl bg-secondary-950 px-6 py-8 sm:px-9 sm:py-10 lg:px-11 lg:py-12"
            >
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -top-24 -right-16 size-72 rounded-full bg-primary-500/10 blur-3xl"
                />
                <div className="relative max-w-2xl">
                    <p className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/6 px-3 py-1 text-xs font-medium text-secondary-100">
                        <span
                            aria-hidden="true"
                            className="size-1.5 rounded-full bg-primary-400"
                        />
                        Competition lobby
                    </p>
                    <h1
                        id="lobby-title"
                        className="mt-5 font-display text-4xl leading-[1.04] font-semibold tracking-tight text-white sm:text-5xl"
                    >
                        {remainingCount === 0 && state.trainees.length > 0
                            ? "All speeches are in."
                            : "The stage is ready."}
                    </h1>
                    <p className="mt-4 max-w-lg text-sm leading-relaxed text-secondary-200 sm:text-base">
                        {heroMessage}
                    </p>
                    <p className="mt-6 text-sm text-secondary-300">
                        {state.trainees.length} speaker
                        {state.trainees.length === 1 ? "" : "s"} in this
                        competition · {state.judges.length} judge
                        {state.judges.length === 1 ? "" : "s"} on the panel.
                    </p>
                </div>
            </section>

            {canStartDeliberation ? (
                <Panel className="overflow-hidden border-primary-200 bg-primary-50">
                    <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
                        <div className="min-w-0">
                            <Badge tone="gold">All speeches are in</Badge>
                            <h2 className="mt-3 font-display text-2xl font-semibold tracking-tight text-secondary-900">
                                Start deliberation
                            </h2>
                            <p className="mt-2 max-w-xl text-sm leading-relaxed text-primary-900/80">
                                Every speaker has completed. Begin the judges’
                                deliberation to set the final ranking; the main
                                screen switches to the deliberation notice.
                            </p>
                            {deliberationError ? (
                                <div className="mt-4">
                                    <Alert
                                        tone="error"
                                        title="Couldn’t start deliberation"
                                    >
                                        {deliberationError}
                                    </Alert>
                                </div>
                            ) : null}
                        </div>
                        <Button
                            className="shrink-0"
                            onClick={() => {
                                void handleStartDeliberation();
                            }}
                            disabled={isStartingDeliberation}
                        >
                            <RiHourglassLine
                                aria-hidden="true"
                                className="size-4"
                            />
                            {isStartingDeliberation
                                ? "Starting…"
                                : "Start deliberation"}
                        </Button>
                    </div>
                </Panel>
            ) : null}

            <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1.35fr)_minmax(0,0.9fr)]">
                <Panel className="overflow-hidden">
                    <div className="border-b border-neutral-100 px-5 py-5 sm:px-6">
                        <h2 className="font-display text-2xl font-semibold tracking-tight text-secondary-900">
                            Speakers
                        </h2>
                        <p className="mt-1 text-sm leading-relaxed text-neutral-500">
                            The snapshot of speakers for this competition ·{" "}
                            {completedCount} completed. Open a speaker when the
                            room is ready.
                        </p>
                    </div>

                    {state.trainees.length === 0 ? (
                        <EmptyState
                            icon={
                                <RiUserLine
                                    aria-hidden="true"
                                    className="size-6"
                                />
                            }
                            title="No speakers in this competition"
                            description="The competition was started without any trainees in the snapshot."
                        />
                    ) : (
                        <ul className="divide-y divide-neutral-100">
                            {state.trainees.map((trainee) => (
                                <li
                                    key={trainee.id}
                                    className="flex items-center gap-3.5 px-5 py-4 sm:gap-4 sm:px-6"
                                >
                                    <Avatar
                                        firstName={trainee.firstName}
                                        lastName={trainee.lastName}
                                        photoUrl={trainee.photoUrl}
                                        alt={fullName(trainee)}
                                    />
                                    <div className="min-w-0 flex-1">
                                        <p className="truncate font-display text-lg leading-snug font-semibold text-secondary-900">
                                            {fullName(trainee)}
                                        </p>
                                        <p className="mt-0.5 truncate text-sm text-neutral-600">
                                            {trainee.fieldOfStudy}
                                        </p>
                                        <p className="mt-1 text-xs text-neutral-500 sm:hidden">
                                            {trainee.pole} ·{" "}
                                            {trainee.academicYear}
                                        </p>
                                    </div>
                                    <div className="flex shrink-0 flex-col items-end gap-1.5">
                                        <Badge
                                            tone={
                                                trainee.completed
                                                    ? "success"
                                                    : "neutral"
                                            }
                                        >
                                            {trainee.completed
                                                ? "Completed"
                                                : "Waiting"}
                                        </Badge>
                                        <span className="hidden text-xs font-medium text-neutral-500 sm:block">
                                            {trainee.pole} ·{" "}
                                            {trainee.academicYear}
                                        </span>
                                    </div>
                                    {trainee.completed ? null : (
                                        <Button
                                            size="sm"
                                            className="shrink-0"
                                            onClick={() => {
                                                void handleOpen(trainee.id);
                                            }}
                                            disabled={pendingTraineeId !== null}
                                        >
                                            <RiPlayCircleLine
                                                aria-hidden="true"
                                                className="size-4"
                                            />
                                            {pendingTraineeId === trainee.id
                                                ? "Opening…"
                                                : "Vote"}
                                        </Button>
                                    )}
                                </li>
                            ))}
                        </ul>
                    )}
                </Panel>

                <Panel className="overflow-hidden border-secondary-100 bg-secondary-50">
                    <div className="border-b border-secondary-100 px-5 py-5 sm:px-6">
                        <h2 className="font-display text-2xl font-semibold tracking-tight text-secondary-900">
                            Voting committee
                        </h2>
                        <p className="mt-1 text-sm leading-relaxed text-neutral-500">
                            {state.judges.length} judge
                            {state.judges.length === 1 ? "" : "s"} snapshotted
                            for this competition. The admin votes too.
                        </p>
                    </div>

                    {state.judges.length === 0 ? (
                        <EmptyState
                            icon={
                                <RiTeamLine
                                    aria-hidden="true"
                                    className="size-6"
                                />
                            }
                            title="No judges on the panel"
                            description="The competition started without any active judges."
                        />
                    ) : (
                        <ul className="divide-y divide-secondary-100">
                            {state.judges.map((judge) => (
                                <li
                                    key={judge.id}
                                    className="flex items-center gap-3 px-5 py-3.5 sm:px-6"
                                >
                                    <Avatar
                                        firstName={judge.firstName}
                                        lastName={judge.lastName}
                                        size="sm"
                                    />
                                    <div className="min-w-0 flex-1">
                                        <p className="truncate text-sm font-medium text-neutral-900">
                                            {fullName(judge)}
                                        </p>
                                        <p className="truncate text-xs text-neutral-500">
                                            @{judge.username}
                                        </p>
                                    </div>
                                    {judge.role === "ADMIN" ? (
                                        <Badge tone="gold">Admin</Badge>
                                    ) : (
                                        <Badge tone="navy">Committee</Badge>
                                    )}
                                </li>
                            ))}
                        </ul>
                    )}
                </Panel>
            </div>
        </div>
    );
}
