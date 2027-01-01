import {
    RiRefreshLine,
} from "@remixicon/react";
import CompetitionLoadingScreen from "../../competition/CompetitionLoadingScreen";
import CompetitionHeader from "../../competition/CompetitionHeader";
import AdminDeliberationStage from "../../competition/AdminDeliberationStage";
import AdminFinalStage from "../../competition/AdminFinalStage";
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
import Alert from "../../components/ui/Alert";
import Badge from "../../components/ui/Badge";
import Button from "../../components/ui/Button";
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
    const { state, status, error, reconnect } = useCompetition();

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

    return (
        <div className="flex min-h-dvh flex-col bg-neutral-100">
            <CompetitionHeader />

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
                    ) : adminState.competition.stage === "DELIBERATION" ? (
                        <AdminDeliberationStage state={adminState} />
                    ) : adminState.competition.stage === "FINAL" ? (
                        <AdminFinalStage state={adminState} />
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
        </div>
    );
}
