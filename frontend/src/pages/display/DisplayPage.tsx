import { useEffect, useState } from "react";
import {
    RiBroadcastLine,
    RiFullscreenExitLine,
    RiFullscreenLine,
    RiHourglassLine,
    RiRefreshLine,
    RiSparklingLine,
    RiTrophyFill,
    RiTrophyLine,
} from "@remixicon/react";
import BrandMark from "../../components/layout/BrandMark";
import Button from "../../components/ui/Button";
import Spinner from "../../components/ui/Spinner";
import TraineePortrait from "../../competition/TraineePortrait";
import { useDisplayCompetition } from "../../competition/useDisplayCompetition";
import { cn } from "../../lib/cn";
import { fullName } from "../../lib/format";
import {
    type CompetitionStage,
    type CompetitionTrainee,
    type DisplayCompetitionState,
    type JudgeScore,
    type RankingEntry,
} from "../../types/voting";

const STAGE_LABELS: Record<CompetitionStage, string> = {
    WAITING: "Waiting for the first speaker",
    VOTING: "Voting is open",
    SCORES: "Scores revealed",
    TOTAL: "Total result",
    DELIBERATION: "The committee is deliberating",
    FINAL: "Final ranking",
};

function describeDisplayAnnouncement(
    activeState: DisplayCompetitionState | null
): string {
    if (activeState === null) {
        return "Standby. The stage is being prepared.";
    }

    const { stage, currentTrainee } = activeState.competition;

    if (stage === "WAITING") {
        return "Lobby. The next speaker is about to begin.";
    }

    if (stage === "FINAL") {
        return "Final ranking revealed.";
    }

    if (stage === "DELIBERATION") {
        return "The committee is deliberating.";
    }

    const speaker = currentTrainee ? ` for ${fullName(currentTrainee)}` : "";
    return `${STAGE_LABELS[stage]}${speaker}.`;
}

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

            <header className="relative flex flex-wrap items-center justify-between gap-x-4 gap-y-3 px-5 py-6 sm:px-8 lg:px-12">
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
                    <FullscreenToggle />
                </div>
            </header>

            <main className="relative flex flex-1 flex-col items-center justify-center px-5 py-10 text-center sm:px-8 lg:px-12">
                {state !== null ? (
                    <p role="status" aria-live="polite" className="sr-only">
                        {describeDisplayAnnouncement(activeState)}
                    </p>
                ) : null}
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
                ) : activeState.competition.stage === "VOTING" &&
                  activeState.competition.currentTrainee ? (
                    <VotingStageView
                        trainee={activeState.competition.currentTrainee}
                    />
                ) : activeState.competition.stage === "SCORES" &&
                  activeState.competition.currentTrainee ? (
                    <ScoresStageView
                        trainee={activeState.competition.currentTrainee}
                        scores={activeState.revealedScores ?? []}
                    />
                ) : activeState.competition.stage === "TOTAL" &&
                  activeState.competition.currentTrainee ? (
                    <TotalStageView
                        trainee={activeState.competition.currentTrainee}
                        total={activeState.total ?? 0}
                        scores={activeState.revealedScores ?? []}
                    />
                ) : activeState.competition.stage === "DELIBERATION" ? (
                    <DeliberationView />
                ) : activeState.competition.stage === "FINAL" ? (
                    <FinalRankingView
                        key={activeState.competition.id}
                        ranking={activeState.ranking ?? []}
                    />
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

function FullscreenToggle() {
    const [isSupported] = useState(
        () =>
            typeof document !== "undefined" &&
            Boolean(document.fullscreenEnabled)
    );
    const [isFullscreen, setIsFullscreen] = useState(
        () =>
            typeof document !== "undefined" &&
            document.fullscreenElement !== null
    );

    useEffect(() => {
        function handleFullscreenChange() {
            setIsFullscreen(document.fullscreenElement !== null);
        }

        document.addEventListener("fullscreenchange", handleFullscreenChange);

        return () => {
            document.removeEventListener(
                "fullscreenchange",
                handleFullscreenChange
            );
        };
    }, []);

    if (!isSupported) {
        return null;
    }

    async function toggleFullscreen() {
        try {
            if (document.fullscreenElement !== null) {
                await document.exitFullscreen();
            } else {
                await document.documentElement.requestFullscreen();
            }
        } catch {
            // Browsers can reject fullscreen changes without a user gesture.
        }
    }

    const label = isFullscreen ? "Exit fullscreen" : "Enter fullscreen";

    return (
        <button
            type="button"
            aria-label={label}
            title={label}
            onClick={() => {
                void toggleFullscreen();
            }}
            className="inline-flex size-8 items-center justify-center rounded-full border border-white/15 bg-white/[0.06] text-secondary-100 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-primary-300"
        >
            {isFullscreen ? (
                <RiFullscreenExitLine
                    aria-hidden="true"
                    className="size-4"
                />
            ) : (
                <RiFullscreenLine aria-hidden="true" className="size-4" />
            )}
        </button>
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
                The next speaker is about to begin.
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

function VotingStageView({ trainee }: { trainee: CompetitionTrainee }) {
    return (
        <div className="w-full max-w-6xl">
            <p className="font-display text-sm tracking-[0.35em] text-primary-400 uppercase">
                Voting is open
            </p>
            <div className="mt-8 flex flex-col items-center gap-8 sm:gap-10 lg:flex-row lg:items-center lg:justify-center lg:gap-16 lg:text-left">
                <TraineePortrait
                    firstName={trainee.firstName}
                    lastName={trainee.lastName}
                    photoUrl={trainee.photoUrl}
                    alt={fullName(trainee)}
                    className="h-64 w-52 rounded-[2rem] text-6xl shadow-2xl ring-4 ring-white/10 sm:h-80 sm:w-64 sm:text-7xl lg:h-[26rem] lg:w-[21rem] lg:text-8xl"
                />
                <div className="max-w-xl">
                    <h1 className="font-display text-5xl leading-[1.02] font-semibold tracking-tight text-white sm:text-6xl lg:text-7xl xl:text-8xl">
                        {fullName(trainee)}
                    </h1>
                    <div
                        aria-hidden="true"
                        className="mx-auto mt-6 h-px w-20 bg-primary-500/50 lg:mx-0"
                    />
                    <p className="mt-6 text-lg leading-relaxed text-secondary-100 sm:text-2xl">
                        {trainee.fieldOfStudy}
                    </p>
                    <p className="mt-2 text-sm tracking-wide text-secondary-300 sm:text-base">
                        {trainee.pole} · {trainee.academicYear}
                    </p>
                </div>
            </div>
        </div>
    );
}

function ScoresStageView({
    trainee,
    scores,
}: {
    trainee: CompetitionTrainee;
    scores: JudgeScore[];
}) {
    const rankedScores = [...scores].sort((a, b) => b.score - a.score);

    return (
        <div className="w-full max-w-6xl">
            <p className="font-display text-sm tracking-[0.35em] text-primary-400 uppercase">
                Scores revealed
            </p>
            <h1 className="mt-4 font-display text-4xl leading-[1.04] font-semibold tracking-tight text-white sm:text-5xl lg:text-6xl">
                {fullName(trainee)}
            </h1>
            <p className="mt-3 text-base text-secondary-200 sm:text-lg">
                {trainee.fieldOfStudy}
            </p>

            {rankedScores.length === 0 ? (
                <p className="mt-12 text-base text-secondary-300 sm:text-lg">
                    The judges’ scores are being prepared.
                </p>
            ) : (
                <ul
                    aria-label={`Judge scores for ${fullName(trainee)}`}
                    className="mx-auto mt-10 w-full max-w-5xl space-y-5 text-left sm:mt-12 sm:space-y-6 lg:space-y-7"
                >
                    {rankedScores.map((score, index) => {
                        const percent = Math.min(
                            100,
                            Math.max(0, (score.score / 20) * 100)
                        );

                        return (
                            <li key={score.judgeId}>
                                <div className="flex items-baseline justify-between gap-4">
                                    <p className="min-w-0 truncate text-lg font-medium text-secondary-100 sm:text-2xl lg:text-3xl">
                                        {fullName(score)}
                                    </p>
                                    <p className="shrink-0 font-display text-3xl leading-none font-semibold text-white tabular-nums sm:text-4xl lg:text-5xl">
                                        {score.score}
                                        <span className="ml-1 text-sm font-medium text-secondary-300 sm:text-base lg:text-lg">
                                            /20
                                        </span>
                                    </p>
                                </div>
                                <div
                                    aria-hidden="true"
                                    className="mt-2.5 h-4 overflow-hidden rounded-full bg-white/[0.08] ring-1 ring-white/10 ring-inset sm:h-5 lg:h-6"
                                >
                                    <div
                                        className="score-bar-fill h-full rounded-full bg-gradient-to-r from-primary-600 via-primary-500 to-primary-400"
                                        style={{
                                            width: `${percent}%`,
                                            animationDelay: `${index * 90}ms`,
                                        }}
                                    />
                                </div>
                            </li>
                        );
                    })}
                </ul>
            )}
        </div>
    );
}

function TotalStageView({
    trainee,
    total,
    scores,
}: {
    trainee: CompetitionTrainee;
    total: number;
    scores: JudgeScore[];
}) {
    const rankedScores = [...scores].sort((a, b) => b.score - a.score);

    return (
        <div className="w-full max-w-6xl">
            <p className="font-display text-sm tracking-[0.35em] text-primary-400 uppercase">
                Total result
            </p>

            <div className="mt-8 flex flex-col items-center gap-8 sm:gap-10 lg:flex-row lg:justify-center lg:gap-16">
                <TraineePortrait
                    firstName={trainee.firstName}
                    lastName={trainee.lastName}
                    photoUrl={trainee.photoUrl}
                    alt={fullName(trainee)}
                    className="h-56 w-44 rounded-[2rem] text-5xl shadow-2xl ring-4 ring-white/10 sm:h-72 sm:w-56 sm:text-7xl lg:h-96 lg:w-80 lg:text-8xl"
                />
                <div className="max-w-2xl">
                    <h1 className="font-display text-4xl leading-[1.04] font-semibold tracking-tight text-white sm:text-5xl lg:text-6xl">
                        {fullName(trainee)}
                    </h1>
                    <p className="mt-3 text-base text-secondary-200 sm:text-lg">
                        {trainee.fieldOfStudy}
                    </p>
                    <div
                        aria-hidden="true"
                        className="mx-auto mt-6 h-px w-20 bg-primary-500/50 lg:mx-0"
                    />
                    <div className="total-reveal mt-6">
                        <p className="text-xs font-medium tracking-[0.25em] text-secondary-300 uppercase sm:text-sm">
                            Combined result
                        </p>
                        <p className="mt-2 flex items-baseline justify-center gap-2 font-display text-8xl leading-none font-semibold tracking-tight text-white tabular-nums sm:text-9xl lg:justify-start lg:text-[10rem]">
                            {total}
                            <span className="text-2xl font-medium text-primary-300 sm:text-3xl lg:text-4xl">
                                /100
                            </span>
                        </p>
                    </div>
                </div>
            </div>

            {rankedScores.length > 0 ? (
                <ul
                    aria-label={`Judge scores for ${fullName(trainee)}`}
                    className="mx-auto mt-10 flex w-full max-w-5xl flex-wrap items-stretch justify-center gap-3 sm:mt-12 sm:gap-4"
                >
                    {rankedScores.map((score) => (
                        <li
                            key={score.judgeId}
                            className="flex min-w-40 flex-1 items-center justify-between gap-4 rounded-2xl border border-white/10 bg-white/[0.06] px-4 py-3 sm:max-w-64 sm:px-5 sm:py-4"
                        >
                            <span className="min-w-0 truncate text-sm font-medium text-secondary-100 sm:text-base">
                                {fullName(score)}
                            </span>
                            <span className="shrink-0 font-display text-xl leading-none font-semibold text-white tabular-nums sm:text-2xl">
                                {score.score}
                                <span className="ml-0.5 text-xs font-medium text-secondary-300">
                                    /20
                                </span>
                            </span>
                        </li>
                    ))}
                </ul>
            ) : null}
        </div>
    );
}

function DeliberationView() {
    return (
        <div className="max-w-4xl">
            <div className="mx-auto grid size-20 place-items-center rounded-full border border-primary-400/25 bg-primary-500/10 text-primary-300">
                <RiHourglassLine aria-hidden="true" className="size-9" />
            </div>
            <p className="mt-8 font-display text-sm tracking-[0.35em] text-primary-400 uppercase">
                Final stage
            </p>
            <h1 className="mt-5 font-display text-5xl leading-[1.02] font-semibold tracking-tight text-white sm:text-6xl lg:text-7xl">
                The committee is deliberating.
            </h1>
            <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-secondary-300 sm:text-lg">
                Every speech has been scored. The judges are reviewing the
                results and settling the official ranking. Please remain
                seated; the winners will be announced here shortly.
            </p>
            <div
                aria-hidden="true"
                className="mt-10 flex items-center justify-center gap-2.5"
            >
                {[0, 1, 2].map((index) => (
                    <span
                        key={index}
                        className="size-2 animate-pulse rounded-full bg-primary-400 [animation-duration:1.6s]"
                        style={{ animationDelay: `${index * 220}ms` }}
                    />
                ))}
            </div>
        </div>
    );
}

const PODIUM_DURATION_MS = 6500;

const PODIUM_TONES: Record<
    number,
    {
        column: string;
        portrait: string;
        bar: string;
    }
> = {
    1: {
        column: "max-w-44 sm:max-w-56 lg:max-w-64",
        portrait:
            "h-28 w-24 rounded-2xl text-3xl ring-4 ring-primary-300/50 shadow-2xl sm:h-40 sm:w-32 sm:text-5xl lg:h-48 lg:w-40 lg:text-6xl",
        bar: "h-32 bg-gradient-to-t from-primary-600 via-primary-400 to-primary-300 text-secondary-950 sm:h-44 lg:h-52",
    },
    2: {
        column: "max-w-36 sm:max-w-44 lg:max-w-52",
        portrait:
            "h-24 w-20 rounded-2xl text-2xl ring-4 ring-secondary-200/40 shadow-2xl sm:h-32 sm:w-28 sm:text-4xl lg:h-40 lg:w-32 lg:text-5xl",
        bar: "h-24 bg-gradient-to-t from-secondary-500 via-secondary-300 to-secondary-200 text-secondary-950 sm:h-32 lg:h-40",
    },
    3: {
        column: "max-w-36 sm:max-w-44 lg:max-w-52",
        portrait:
            "h-20 w-16 rounded-2xl text-2xl ring-4 ring-orange-300/40 shadow-2xl sm:h-28 sm:w-24 sm:text-3xl lg:h-36 lg:w-28 lg:text-4xl",
        bar: "h-20 bg-gradient-to-t from-orange-600 via-orange-400 to-orange-300 text-secondary-950 sm:h-24 lg:h-32",
    },
};

const FULL_RANK_TONES: Record<
    number,
    { row: string; rankBadge: string; score: string }
> = {
    1: {
        row: "border-primary-400/40 bg-primary-500/[0.09]",
        rankBadge:
            "bg-gradient-to-br from-primary-300 to-primary-500 text-secondary-950",
        score: "text-primary-200",
    },
    2: {
        row: "border-secondary-300/30 bg-secondary-400/[0.08]",
        rankBadge:
            "bg-gradient-to-br from-secondary-200 to-secondary-400 text-secondary-950",
        score: "text-secondary-100",
    },
    3: {
        row: "border-orange-300/30 bg-orange-400/[0.08]",
        rankBadge:
            "bg-gradient-to-br from-orange-300 to-orange-500 text-secondary-950",
        score: "text-orange-100",
    },
};

const DEFAULT_RANK_TONE = {
    row: "border-white/10 bg-white/[0.04]",
    rankBadge: "bg-white/[0.08] text-secondary-100",
    score: "text-white",
};

function FinalRankingView({ ranking }: { ranking: RankingEntry[] }) {
    const [showFullRanking, setShowFullRanking] = useState(
        () =>
            typeof window !== "undefined" &&
            window.matchMedia("(prefers-reduced-motion: reduce)").matches
    );

    useEffect(() => {
        if (showFullRanking) {
            return;
        }

        const timer = window.setTimeout(() => {
            setShowFullRanking(true);
        }, PODIUM_DURATION_MS);

        return () => window.clearTimeout(timer);
    }, [showFullRanking]);

    const orderedRanking = [...ranking].sort((a, b) => a.rank - b.rank);

    if (orderedRanking.length === 0) {
        return (
            <div className="max-w-3xl">
                <p className="font-display text-sm tracking-[0.35em] text-primary-400 uppercase">
                    Final ranking
                </p>
                <h1 className="mt-5 font-display text-4xl leading-[1.04] font-semibold tracking-tight text-white sm:text-5xl lg:text-6xl">
                    The final ranking is being prepared.
                </h1>
            </div>
        );
    }

    return showFullRanking ? (
        <FullRankingView ranking={orderedRanking} />
    ) : (
        <PodiumView ranking={orderedRanking} />
    );
}

function PodiumView({ ranking }: { ranking: RankingEntry[] }) {
    const topThree = ranking.slice(0, 3);
    const podiumOrder = [topThree[1], topThree[0], topThree[2]].filter(
        (entry): entry is RankingEntry => entry !== undefined
    );

    return (
        <div className="w-full">
            <div className="mx-auto max-w-4xl">
                <p className="inline-flex items-center gap-2 font-display text-sm tracking-[0.35em] text-primary-400 uppercase">
                    <RiSparklingLine aria-hidden="true" className="size-4" />
                    Final ranking
                </p>
                <h1 className="mt-4 font-display text-4xl leading-[1.02] font-semibold tracking-tight text-white sm:text-5xl lg:text-6xl">
                    The winners are revealed.
                </h1>
                <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-secondary-300 sm:text-base">
                    Celebrating the top three speakers of the competition.
                </p>
            </div>

            <div
                role="group"
                aria-label="Top three speakers podium"
                className="mx-auto mt-8 flex w-full max-w-5xl items-end justify-center gap-2.5 text-center sm:mt-10 sm:gap-5 lg:gap-8"
            >
                {podiumOrder.map((entry, index) => {
                    const tone =
                        PODIUM_TONES[entry.rank] ?? PODIUM_TONES[3];
                    const delay = index * 220;

                    return (
                        <div
                            key={entry.trainee.id}
                            className={cn(
                                "podium-step flex w-full min-w-0 flex-col items-center",
                                tone.column
                            )}
                            style={{ animationDelay: `${delay}ms` }}
                        >
                            {entry.rank === 1 ? (
                                <RiTrophyFill
                                    aria-hidden="true"
                                    className="mb-2 size-6 text-primary-300 drop-shadow-[0_0_12px_rgba(255,195,46,0.45)] sm:size-8"
                                />
                            ) : (
                                <span
                                    aria-hidden="true"
                                    className="mb-2 h-6 sm:h-8"
                                />
                            )}
                            <TraineePortrait
                                firstName={entry.trainee.firstName}
                                lastName={entry.trainee.lastName}
                                photoUrl={entry.trainee.photoUrl}
                                alt={fullName(entry.trainee)}
                                className={tone.portrait}
                            />
                            <p
                                className={cn(
                                    "mt-3 w-full truncate font-display font-semibold tracking-tight text-white sm:mt-4",
                                    entry.rank === 1
                                        ? "text-xl sm:text-3xl lg:text-4xl"
                                        : "text-lg sm:text-2xl lg:text-3xl"
                                )}
                            >
                                {fullName(entry.trainee)}
                            </p>
                            <p className="mt-1 w-full truncate text-[11px] text-secondary-300 sm:text-sm">
                                {entry.trainee.fieldOfStudy}
                            </p>
                            <p className="mt-2 flex items-baseline gap-0.5 font-display text-2xl leading-none font-semibold text-white tabular-nums sm:text-4xl">
                                {entry.total}
                                <span className="text-xs font-medium text-secondary-300 sm:text-sm">
                                    /100
                                </span>
                            </p>

                            <div
                                className={cn(
                                    "mt-4 flex w-full flex-col items-center justify-center rounded-t-2xl border border-b-0 border-white/15 px-2 shadow-2xl",
                                    tone.bar
                                )}
                            >
                                <span className="font-display text-4xl leading-none font-semibold tabular-nums sm:text-6xl lg:text-7xl">
                                    {entry.rank}
                                </span>
                                <span
                                    className={cn(
                                        "mt-1 text-[9px] font-semibold tracking-[0.18em] uppercase sm:text-[10px]",
                                        "text-secondary-950/70"
                                    )}
                                >
                                    {entry.rank === 1
                                        ? "Winner"
                                        : entry.rank === 2
                                          ? "Runner-up"
                                          : "Third place"}
                                </span>
                            </div>
                        </div>
                    );
                })}
            </div>

            <p className="mt-6 text-[11px] tracking-[0.3em] text-secondary-400 uppercase sm:text-xs">
                Full ranking follows
            </p>
            <div
                aria-hidden="true"
                className="mt-2 flex items-center justify-center gap-2"
            >
                {[0, 1, 2].map((index) => (
                    <span
                        key={index}
                        className="size-1.5 animate-pulse rounded-full bg-primary-400 [animation-duration:1.4s]"
                        style={{ animationDelay: `${index * 180}ms` }}
                    />
                ))}
            </div>
        </div>
    );
}

function FullRankingView({ ranking }: { ranking: RankingEntry[] }) {
    return (
        <div className="w-full max-w-6xl">
            <div className="mx-auto max-w-4xl">
                <p className="inline-flex items-center gap-2 font-display text-sm tracking-[0.35em] text-primary-400 uppercase">
                    <RiSparklingLine aria-hidden="true" className="size-4" />
                    Final ranking
                </p>
                <h1 className="mt-3 font-display text-4xl leading-[1.02] font-semibold tracking-tight text-white sm:text-5xl lg:text-6xl">
                    Official results
                </h1>
                <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-secondary-300 sm:text-base">
                    Congratulations to every speaker on stage today.
                </p>
            </div>

            <ol
                aria-label="Official final ranking"
                className="mx-auto mt-6 w-full max-w-5xl space-y-2 text-left sm:mt-8 sm:space-y-2.5"
            >
                {ranking.map((entry, index) => {
                    const tone = FULL_RANK_TONES[entry.rank] ?? DEFAULT_RANK_TONE;
                    const isTopThree = entry.rank <= 3;

                    return (
                        <li
                            key={entry.trainee.id}
                            className={cn(
                                "ranking-row flex items-center gap-3 rounded-2xl border px-3.5 py-2.5 backdrop-blur-sm sm:gap-4 sm:px-5",
                                isTopThree ? "sm:py-3.5" : "sm:py-3",
                                tone.row
                            )}
                            style={{
                                animationDelay: `${Math.min(index, 10) * 70}ms`,
                            }}
                        >
                            <span
                                aria-label={`Rank ${entry.rank}`}
                                className={cn(
                                    "grid shrink-0 place-items-center rounded-xl font-display font-semibold tabular-nums",
                                    tone.rankBadge,
                                    isTopThree
                                        ? "size-10 text-lg sm:size-12 sm:text-xl"
                                        : "size-8 text-sm sm:size-10 sm:text-base"
                                )}
                            >
                                {entry.rank}
                            </span>

                            <TraineePortrait
                                firstName={entry.trainee.firstName}
                                lastName={entry.trainee.lastName}
                                photoUrl={entry.trainee.photoUrl}
                                alt={fullName(entry.trainee)}
                                className={cn(
                                    "rounded-xl",
                                    isTopThree
                                        ? "size-11 text-lg sm:size-14 sm:text-xl"
                                        : "size-9 text-sm sm:size-11 sm:text-base"
                                )}
                            />

                            <div className="min-w-0 flex-1">
                                <p
                                    className={cn(
                                        "truncate font-display leading-snug font-semibold text-white",
                                        isTopThree
                                            ? "text-lg sm:text-2xl"
                                            : "text-base sm:text-lg"
                                    )}
                                >
                                    {fullName(entry.trainee)}
                                </p>
                                <p className="truncate text-[11px] text-secondary-300 sm:text-sm">
                                    {entry.trainee.fieldOfStudy}
                                    <span className="hidden sm:inline">
                                        {" "}
                                        · {entry.trainee.pole}
                                    </span>
                                </p>
                            </div>

                            {entry.rank === 1 ? (
                                <RiTrophyFill
                                    aria-hidden="true"
                                    className="hidden size-5 shrink-0 text-primary-300 sm:block"
                                />
                            ) : null}

                            <p
                                className={cn(
                                    "flex shrink-0 items-baseline gap-0.5 font-display leading-none font-semibold tabular-nums",
                                    tone.score,
                                    isTopThree
                                        ? "text-2xl sm:text-3xl"
                                        : "text-lg sm:text-2xl"
                                )}
                            >
                                {entry.total}
                                <span className="text-[11px] font-medium text-secondary-300 sm:text-xs">
                                    /100
                                </span>
                            </p>
                        </li>
                    );
                })}
            </ol>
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
