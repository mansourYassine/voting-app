import { useState } from "react";
import { useNavigate } from "react-router";
import {
    RiLogoutBoxRLine,
    RiRefreshLine,
    RiStopCircleLine,
} from "@remixicon/react";
import { ApiError } from "../../api";
import { useAuth } from "../../auth/useAuth";
import ConnectionBadge from "../../competition/ConnectionBadge";
import CompetitionLoadingScreen from "../../competition/CompetitionLoadingScreen";
import AdminLobby from "../../competition/AdminLobby";
import AdminScoresStage from "../../competition/AdminScoresStage";
import AdminTotalStage from "../../competition/AdminTotalStage";
import AdminVotingStage from "../../competition/AdminVotingStage";
import { useCompetition } from "../../competition/useCompetition";
import { fullName } from "../../lib/format";
import {
    type AdminCompetitionState,
    type CompetitionStage,
} from "../../types/voting";
import BrandMark from "../../components/layout/BrandMark";
import Alert from "../../components/ui/Alert";
import Avatar from "../../components/ui/Avatar";
import Badge from "../../components/ui/Badge";
import Button from "../../components/ui/Button";
import Dialog from "../../components/ui/Dialog";
import Panel from "../../components/ui/Panel";

const STAGE_LABELS: Record<CompetitionStage, string> = {
    WAITING: "Lobby",
    VOTING: "Voting open",
    SCORES: "Scores revealed",
    TOTAL: "Total revealed",
    DELIBERATION: "Judges’ deliberation",
    FINAL: "Final ranking",
};

export default function VotingDashboardPage() {
    const navigate = useNavigate();
    const { user, logout } = useAuth();
    const { state, status, error, stop, reconnect } = useCompetition();
    const [stopDialogOpen, setStopDialogOpen] = useState(false);
    const [stopError, setStopError] = useState<string | null>(null);
    const [isStopping, setIsStopping] = useState(false);
    const [isLoggingOut, setIsLoggingOut] = useState(false);

    if (state === null) {
        return (
            <CompetitionLoadingScreen
                status={status}
                error={error}
                onRetry={reconnect}
                message="Opening the live dashboard…"
            />
        );
    }

    if (state.competition === null) {
        return (
            <CompetitionLoadingScreen
                status="loading"
                error="There is no active competition."
                message="Returning to the admin overview…"
            />
        );
    }

    const adminState = state as AdminCompetitionState;

    async function handleStop() {
        setStopError(null);
        setIsStopping(true);

        try {
            await stop();
            navigate("/admin", { replace: true });
        } catch (stopFailure: unknown) {
            setStopError(
                stopFailure instanceof ApiError
                    ? stopFailure.message
                    : "Could not stop the competition."
            );
            setIsStopping(false);
        }
    }

    async function handleLogout() {
        setIsLoggingOut(true);
        await logout();
        navigate("/login", { replace: true });
    }

    function closeStopDialog() {
        if (isStopping) {
            return;
        }

        setStopDialogOpen(false);
        setStopError(null);
    }

    return (
        <div className="flex min-h-dvh flex-col bg-neutral-100">
            <header className="bg-secondary-950">
                <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
                    <div className="flex items-center gap-3">
                        <BrandMark compact />
                        <ConnectionBadge status={status} />
                    </div>

                    <div className="flex items-center gap-2">
                        {user ? (
                            <div className="hidden items-center gap-2 md:flex">
                                <div className="text-right">
                                    <p className="max-w-36 truncate text-xs font-medium text-white">
                                        {fullName(user)}
                                    </p>
                                    <p className="text-[11px] text-secondary-300">
                                        Admin
                                    </p>
                                </div>
                                <Avatar
                                    firstName={user.firstName}
                                    lastName={user.lastName}
                                    size="sm"
                                />
                            </div>
                        ) : null}

                        <Button
                            variant="ghost"
                            size="sm"
                            className="px-2.5 text-secondary-200 hover:bg-white/10 hover:text-white"
                            aria-label="Sign out"
                            title="Sign out"
                            onClick={() => {
                                void handleLogout();
                            }}
                            disabled={isLoggingOut}
                        >
                            <RiLogoutBoxRLine
                                aria-hidden="true"
                                className="size-4"
                            />
                        </Button>

                        <Button
                            variant="danger"
                            size="sm"
                            onClick={() => {
                                setStopError(null);
                                setStopDialogOpen(true);
                            }}
                        >
                            <RiStopCircleLine
                                aria-hidden="true"
                                className="size-4"
                            />
                            Stop competition
                        </Button>
                    </div>
                </div>
            </header>

            <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 lg:px-10 lg:py-10">
                <div className="space-y-5">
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
                                <RiRefreshLine
                                    aria-hidden="true"
                                    className="size-4"
                                />
                                Try again
                            </Button>
                        </Alert>
                    ) : null}

                    {adminState.competition.stage === "WAITING" &&
                    adminState.competition.currentTrainee === null ? (
                        <AdminLobby state={adminState} />
                    ) : adminState.competition.stage === "VOTING" &&
                      adminState.competition.currentTrainee !== null ? (
                        <AdminVotingStage state={adminState} />
                    ) : adminState.competition.stage === "SCORES" &&
                      adminState.competition.currentTrainee !== null ? (
                        <AdminScoresStage state={adminState} />
                    ) : adminState.competition.stage === "TOTAL" &&
                      adminState.competition.currentTrainee !== null ? (
                        <AdminTotalStage state={adminState} />
                    ) : (
                        <Panel className="px-6 py-12 text-center">
                            <Badge tone="gold">
                                {STAGE_LABELS[adminState.competition.stage]}
                            </Badge>
                            <h1 className="mt-4 font-display text-3xl font-semibold tracking-tight text-secondary-900">
                                {adminState.competition.currentTrainee
                                    ? fullName(
                                          adminState.competition.currentTrainee
                                      )
                                    : "Competition in progress"}
                            </h1>
                            <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-neutral-600">
                                The live controls for this stage are coming in
                                the next update.
                            </p>
                        </Panel>
                    )}
                </div>
            </main>

            <Dialog
                open={stopDialogOpen}
                title="Stop the competition?"
                description="Stopping ends the live session for every judge and the display screen. Recorded votes are kept, but this competition cannot be resumed."
                onClose={closeStopDialog}
            >
                <div className="mt-5 space-y-4">
                    {stopError ? (
                        <Alert tone="error" title="Couldn’t stop the competition">
                            {stopError}
                        </Alert>
                    ) : null}

                    <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                        <Button
                            variant="secondary"
                            onClick={closeStopDialog}
                            disabled={isStopping}
                        >
                            Cancel
                        </Button>
                        <Button
                            variant="danger"
                            onClick={() => {
                                void handleStop();
                            }}
                            disabled={isStopping}
                        >
                            {isStopping ? "Stopping…" : "Stop competition"}
                        </Button>
                    </div>
                </div>
            </Dialog>
        </div>
    );
}
