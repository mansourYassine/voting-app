import { useState } from "react";
import { useNavigate } from "react-router";
import { RiHourglassLine, RiLogoutBoxRLine } from "@remixicon/react";
import { useAuth } from "../../auth/useAuth";
import ConnectionBadge from "../../competition/ConnectionBadge";
import CompetitionLoadingScreen from "../../competition/CompetitionLoadingScreen";
import { useCompetition } from "../../competition/useCompetition";
import { fullName } from "../../lib/format";
import {
    type CommitteeCompetitionState,
    type CompetitionStage,
} from "../../types/voting";
import BrandMark from "../../components/layout/BrandMark";
import Alert from "../../components/ui/Alert";
import Avatar from "../../components/ui/Avatar";
import Badge from "../../components/ui/Badge";
import Button from "../../components/ui/Button";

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
    const { state, status, error, reconnect } = useCompetition();
    const navigate = useNavigate();
    const [isLoggingOut, setIsLoggingOut] = useState(false);

    if (!user) {
        return null;
    }

    async function handleLogout() {
        setIsLoggingOut(true);
        await logout();
        navigate("/login", { replace: true });
    }

    const header = (
        <header className="bg-secondary-950 px-4 py-4 sm:px-8">
            <div className="mx-auto flex max-w-5xl items-center justify-between gap-4">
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

    const activeState =
        state.competition === null
            ? null
            : (state as CommitteeCompetitionState);
    const isWaiting =
        activeState === null || activeState.competition.stage === "WAITING";

    return (
        <div className="min-h-dvh bg-neutral-100">
            {header}

            <main className="mx-auto flex max-w-3xl flex-col items-center px-4 py-12 text-center sm:px-6 sm:py-20">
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
