import {
    RiBroadcastLine,
    RiRefreshLine,
    RiTrophyLine,
} from "@remixicon/react";
import BrandMark from "../../components/layout/BrandMark";
import Button from "../../components/ui/Button";
import Spinner from "../../components/ui/Spinner";
import { useDisplayCompetition } from "../../competition/useDisplayCompetition";
import { cn } from "../../lib/cn";
import {
    type CompetitionStage,
    type DisplayCompetitionState,
} from "../../types/voting";

const STAGE_LABELS: Record<CompetitionStage, string> = {
    WAITING: "Waiting for the first speaker",
    VOTING: "Voting is open",
    SCORES: "Scores revealed",
    TOTAL: "Total result",
    DELIBERATION: "The committee is deliberating",
    FINAL: "Final ranking",
};

export default function DisplayPage() {
    const { state, status, error, retry } = useDisplayCompetition();
    const activeState =
        state !== null && state.competition !== null
            ? (state as DisplayCompetitionState)
            : null;

    return (
        <div className="relative flex min-h-dvh flex-col overflow-hidden bg-secondary-950 text-white">
            <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-40 left-1/2 size-[42rem] -translate-x-1/2 rounded-full bg-primary-500/[0.07] blur-3xl"
            />
            <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-48 -left-24 size-[30rem] rounded-full bg-secondary-600/30 blur-3xl"
            />
            <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-24 top-1/3 size-[26rem] rounded-full bg-primary-500/[0.05] blur-3xl"
            />

            <header className="relative flex items-center justify-between gap-4 px-5 py-6 sm:px-8 lg:px-12">
                <BrandMark />
                <div className="flex items-center gap-2">
                    {status === "reconnecting" ? (
                        <span className="inline-flex items-center gap-2 rounded-full border border-primary-400/30 bg-primary-500/10 px-3 py-1.5 text-xs font-medium text-primary-200">
                            <Spinner className="size-3.5" />
                            Reconnecting…
                        </span>
                    ) : status === "connected" && activeState ? (
                        <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-3 py-1.5 text-xs font-medium text-secondary-100">
                            <span
                                aria-hidden="true"
                                className="size-1.5 rounded-full bg-success"
                            />
                            Live
                        </span>
                    ) : null}
                </div>
            </header>

            <main className="relative flex flex-1 flex-col items-center justify-center px-5 py-10 text-center sm:px-8 lg:px-12">
                {state === null ? (
                    <ConnectionView
                        error={error}
                        status={status}
                        onRetry={retry}
                    />
                ) : activeState === null ? (
                    <StandbyView />
                ) : activeState.competition.stage === "WAITING" ? (
                    <LobbyView />
                ) : (
                    <LiveStageView state={activeState} />
                )}
            </main>

            <footer className="relative flex items-center justify-center gap-2 px-5 pb-6 text-xs tracking-[0.2em] text-secondary-400 uppercase sm:pb-8">
                <span>CMC Public Speaking Competition</span>
            </footer>
        </div>
    );
}

function ConnectionView({
    status,
    error,
    onRetry,
}: {
    status: string;
    error: string | null;
    onRetry: () => void;
}) {
    const showError = error !== null && status === "disconnected";

    return (
        <div
            role="status"
            className="flex max-w-md flex-col items-center gap-4"
        >
            {showError ? (
                <>
                    <p className="font-display text-3xl font-semibold text-white">
                        Display offline
                    </p>
                    <p className="text-sm leading-relaxed text-secondary-300">
                        {error}
                    </p>
                    <Button variant="secondary" size="sm" onClick={onRetry}>
                        <RiRefreshLine
                            aria-hidden="true"
                            className="size-4"
                        />
                        Try again
                    </Button>
                </>
            ) : (
                <div className="flex items-center gap-3 text-sm text-secondary-200">
                    <Spinner className="size-5 text-primary-400" />
                    Connecting to the live display…
                </div>
            )}
        </div>
    );
}

function StandbyView() {
    return (
        <div className="max-w-3xl">
            <div className="mx-auto grid size-20 place-items-center rounded-full border border-primary-400/25 bg-primary-500/10 text-primary-300">
                <RiTrophyLine aria-hidden="true" className="size-9" />
            </div>
            <p className="mt-8 font-display text-sm tracking-[0.35em] text-primary-400 uppercase">
                Stand by
            </p>
            <h1 className="mt-5 font-display text-5xl leading-[1.02] font-semibold tracking-tight text-white sm:text-6xl lg:text-7xl">
                The stage is being prepared.
            </h1>
            <p className="mx-auto mt-6 max-w-xl text-base leading-relaxed text-secondary-300 sm:text-lg">
                The live competition will begin here shortly. Speakers, scores,
                and the final ranking will appear on this screen in real time.
            </p>
        </div>
    );
}

function LobbyView() {
    return (
        <div className="max-w-3xl">
            <div className="mx-auto grid size-20 place-items-center rounded-full border border-primary-400/25 bg-primary-500/10 text-primary-300">
                <RiBroadcastLine aria-hidden="true" className="size-9" />
            </div>
            <p className="mt-8 font-display text-sm tracking-[0.35em] text-primary-400 uppercase">
                Competition live
            </p>
            <h1 className="mt-5 font-display text-5xl leading-[1.02] font-semibold tracking-tight text-white sm:text-6xl lg:text-7xl">
                The first speaker is about to begin.
            </h1>
            <p className="mx-auto mt-6 max-w-xl text-base leading-relaxed text-secondary-300 sm:text-lg">
                Please take your seats. The next speaker will be announced on
                this screen.
            </p>
            <div
                aria-hidden="true"
                className="mx-auto mt-10 h-px w-24 bg-primary-500/50"
            />
        </div>
    );
}

function LiveStageView({ state }: { state: DisplayCompetitionState }) {
    const trainee = state.competition.currentTrainee;
    const heading =
        trainee !== null
            ? `${trainee.firstName} ${trainee.lastName}`
            : STAGE_LABELS[state.competition.stage];

    return (
        <div className="max-w-3xl">
            <p className="font-display text-sm tracking-[0.35em] text-primary-400 uppercase">
                {STAGE_LABELS[state.competition.stage]}
            </p>
            <h1
                className={cn(
                    "mt-5 font-display leading-[1.04] font-semibold tracking-tight text-white",
                    "text-5xl sm:text-6xl lg:text-7xl"
                )}
            >
                {heading}
            </h1>
            <p className="mx-auto mt-6 max-w-xl text-base leading-relaxed text-secondary-300 sm:text-lg">
                The live presentation for this stage is on its way.
            </p>
        </div>
    );
}
