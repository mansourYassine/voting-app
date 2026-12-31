import {
    RiBroadcastLine,
    RiHourglassLine,
    RiRefreshLine,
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
