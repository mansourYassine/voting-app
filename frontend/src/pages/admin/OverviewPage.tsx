import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router";
import {
    RiAddLine,
    RiPlayFill,
    RiRefreshLine,
    RiTeamLine,
    RiUserAddLine,
} from "@remixicon/react";
import { ApiError, listJudges, listTrainees } from "../../api";
import { useCompetition } from "../../competition/useCompetition";
import { buttonClasses } from "../../lib/button-styles";
import { cn } from "../../lib/cn";
import { fullName } from "../../lib/format";
import { type Judge } from "../../types/judge";
import { type Trainee } from "../../types/trainee";
import Alert from "../../components/ui/Alert";
import Avatar from "../../components/ui/Avatar";
import Badge from "../../components/ui/Badge";
import Button from "../../components/ui/Button";
import EmptyState from "../../components/ui/EmptyState";

type LoadStatus = "loading" | "ready" | "error";

export default function OverviewPage() {
    const navigate = useNavigate();
    const { start } = useCompetition();
    const [trainees, setTrainees] = useState<Trainee[]>([]);
    const [judges, setJudges] = useState<Judge[]>([]);
    const [status, setStatus] = useState<LoadStatus>("loading");
    const [loadError, setLoadError] = useState<string | null>(null);
    const [startError, setStartError] = useState<string | null>(null);
    const [isStarting, setIsStarting] = useState(false);
    const [reloadKey, setReloadKey] = useState(0);

    useEffect(() => {
        const controller = new AbortController();

        async function load() {
            try {
                const [traineeData, judgeData] = await Promise.all([
                    listTrainees(controller.signal),
                    listJudges(controller.signal),
                ]);

                if (controller.signal.aborted) {
                    return;
                }

                setTrainees(traineeData);
                setJudges(judgeData);
                setStatus("ready");
            } catch (error: unknown) {
                if (controller.signal.aborted) {
                    return;
                }

                setLoadError(
                    error instanceof ApiError
                        ? error.message
                        : "Could not load the competition overview."
                );
                setStatus("error");
            }
        }

        void load();

        return () => controller.abort();
    }, [reloadKey]);

    const activeCount = judges.filter((judge) => judge.isActive).length;

    const heroSummary =
        status === "ready"
            ? `${countLabel(trainees.length, "speaker")} and ${countLabel(
                  judges.length,
                  "committee member"
              )}.`
            : status === "error"
              ? "The line-up couldn't be loaded."
              : "Loading the line-up…";

    const speakersSummary =
        status === "ready"
            ? `${countLabel(
                  trainees.length,
                  "speaker"
              )} registered for this year's competition.`
            : "The trainees taking the stage.";

    const committeeSummary =
        status === "ready" && judges.length > 0
            ? `${countLabel(judges.length, "member")}, ${activeCount} active. The admin votes alongside the teachers.`
            : "The teachers and admin who score each speech.";

    function retryLoad() {
        setStatus("loading");
        setLoadError(null);
        setReloadKey((key) => key + 1);
    }

    async function handleStart() {
        if (isStarting) {
            return;
        }

        setStartError(null);
        setIsStarting(true);

        try {
            await start();
            navigate("/admin/voting-dashboard");
        } catch (error: unknown) {
            setStartError(
                error instanceof ApiError
                    ? error.message
                    : "Could not start the competition."
            );
            setIsStarting(false);
        }
    }

    return (
        <div className="space-y-6">
            <section
                aria-labelledby="overview-title"
                className="relative overflow-hidden rounded-3xl bg-secondary-950 px-6 py-8 sm:px-9 sm:py-10 lg:px-11 lg:py-12"
            >
                <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between lg:gap-12">
                    <div className="max-w-2xl">
                        <p className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-3 py-1 text-xs font-medium text-secondary-100">
                            <span
                                aria-hidden="true"
                                className="size-1.5 rounded-full bg-primary-400"
                            />
                            Not started
                        </p>
                        <h1
                            id="overview-title"
                            className="mt-5 font-display text-4xl leading-[1.04] font-semibold tracking-tight text-white sm:text-5xl lg:text-6xl"
                        >
                            Let the speeches begin.
                        </h1>
                        <p className="mt-4 max-w-lg text-sm leading-relaxed text-secondary-200 sm:text-base">
                            Review the speakers and the voting committee before
                            you open the first speech.
                        </p>
                        <p className="mt-6 text-sm text-secondary-300">
                            {heroSummary}
                        </p>
                    </div>

                    <Button
                        size="lg"
                        className="w-full shrink-0 shadow-[0_14px_36px_-10px_rgba(245,180,14,0.45)] focus-visible:outline-primary-300! sm:w-auto"
                        onClick={() => {
                            void handleStart();
                        }}
                        disabled={isStarting}
                    >
                        <RiPlayFill aria-hidden="true" className="size-5" />
                        {isStarting ? "Starting…" : "Start competition"}
                    </Button>
                </div>
            </section>

            {startError ? (
                <Alert tone="error" title="Couldn’t start the competition">
                    {startError}
                </Alert>
            ) : null}

            {status === "error" ? (
                <Alert tone="error" title="The overview didn't load">
                    <p>{loadError}</p>
                    <Button
                        variant="secondary"
                        size="sm"
                        className="mt-3"
                        onClick={retryLoad}
                    >
                        <RiRefreshLine aria-hidden="true" className="size-4" />
                        Try again
                    </Button>
                </Alert>
            ) : null}

            {status === "loading" ? <OverviewSkeleton /> : null}

            {status === "ready" ? (
                <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1.35fr)_minmax(0,0.9fr)]">
                    <section
                        aria-labelledby="speakers-title"
                        className="overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)]"
                    >
                        <RosterHeader
                            id="speakers-title"
                            title="Speakers"
                            summary={speakersSummary}
                            manageTo="/admin/trainees"
                            manageLabel="Manage trainees"
                            className="border-neutral-100"
                        />

                        {trainees.length === 0 ? (
                            <EmptyState
                                icon={
                                    <RiUserAddLine
                                        aria-hidden="true"
                                        className="size-6"
                                    />
                                }
                                title="No speakers yet"
                                description="Add the first trainee so the line-up is ready when voting opens."
                                action={
                                    <Link
                                        to="/admin/trainees/new"
                                        className={buttonClasses("primary")}
                                    >
                                        <RiAddLine
                                            aria-hidden="true"
                                            className="size-4"
                                        />
                                        Add trainee
                                    </Link>
                                }
                            />
                        ) : (
                            <ul className="divide-y divide-neutral-100">
                                {trainees.map((trainee) => (
                                    <li
                                        key={trainee.id}
                                        className="flex items-center gap-3.5 px-5 py-4 transition-colors hover:bg-neutral-50/70 sm:gap-4 sm:px-6"
                                    >
                                        <Avatar
                                            firstName={trainee.firstName}
                                            lastName={trainee.lastName}
                                            photoUrl={trainee.photoUrl}
                                        />
                                        <div className="min-w-0 flex-1">
                                            <p className="truncate font-display text-lg leading-snug font-semibold text-secondary-900">
                                                {fullName(trainee)}
                                            </p>
                                            <p className="mt-0.5 truncate text-sm text-neutral-600">
                                                {trainee.fieldOfStudy}
                                            </p>
                                            <p className="mt-1.5 flex flex-wrap items-center gap-x-2 text-xs text-neutral-500 sm:hidden">
                                                <span>{trainee.pole}</span>
                                                <span className="border-l border-neutral-300 pl-2">
                                                    {trainee.academicYear}
                                                </span>
                                            </p>
                                        </div>
                                        <div className="hidden shrink-0 flex-col items-end gap-1.5 sm:flex">
                                            <Badge>
                                                {trainee.academicYear}
                                            </Badge>
                                            <span className="text-xs font-medium text-neutral-500">
                                                {trainee.pole}
                                            </span>
                                        </div>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </section>

                    <section
                        aria-labelledby="committee-title"
                        className="overflow-hidden rounded-2xl border border-secondary-100 bg-secondary-50 shadow-[0_1px_2px_rgba(8,38,79,0.04)]"
                    >
                        <RosterHeader
                            id="committee-title"
                            title="Voting committee"
                            summary={committeeSummary}
                            manageTo="/admin/judges"
                            manageLabel="Manage judges"
                            className="border-secondary-100"
                        />

                        {judges.length === 0 ? (
                            <EmptyState
                                icon={
                                    <RiTeamLine
                                        aria-hidden="true"
                                        className="size-6"
                                    />
                                }
                                title="No committee members yet"
                                description="Add the first teacher to the voting committee. The admin can vote too."
                                action={
                                    <Link
                                        to="/admin/judges/new"
                                        className={buttonClasses("primary")}
                                    >
                                        <RiAddLine
                                            aria-hidden="true"
                                            className="size-4"
                                        />
                                        Add judge
                                    </Link>
                                }
                            />
                        ) : (
                            <ul className="divide-y divide-secondary-100">
                                {judges.map((judge) => (
                                    <li
                                        key={judge.id}
                                        className="flex items-center gap-3 px-5 py-3.5 transition-colors hover:bg-white/70 sm:px-6"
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
                                        <div className="flex shrink-0 flex-col items-end gap-1.5">
                                            {judge.role === "ADMIN" ? (
                                                <Badge tone="gold">Admin</Badge>
                                            ) : (
                                                <Badge tone="navy">
                                                    Committee
                                                </Badge>
                                            )}
                                            <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-neutral-500">
                                                <span
                                                    aria-hidden="true"
                                                    className={cn(
                                                        "size-1.5 rounded-full",
                                                        judge.isActive
                                                            ? "bg-success"
                                                            : "bg-neutral-400"
                                                    )}
                                                />
                                                {judge.isActive
                                                    ? "Active"
                                                    : "Inactive"}
                                            </span>
                                        </div>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </section>
                </div>
            ) : null}
        </div>
    );
}

interface RosterHeaderProps {
    id: string;
    title: string;
    summary: string;
    manageTo: string;
    manageLabel: string;
    className?: string;
}

function RosterHeader({
    id,
    title,
    summary,
    manageTo,
    manageLabel,
    className,
}: RosterHeaderProps) {
    return (
        <div
            className={cn(
                "flex items-start justify-between gap-4 border-b px-5 py-5 sm:px-6",
                className
            )}
        >
            <div className="min-w-0">
                <h2
                    id={id}
                    className="font-display text-2xl font-semibold tracking-tight text-secondary-900"
                >
                    {title}
                </h2>
                <p className="mt-1 text-sm leading-relaxed text-neutral-500">
                    {summary}
                </p>
            </div>
            <Link
                to={manageTo}
                className="-mt-1 -mr-2 shrink-0 rounded-lg px-2 py-1 text-sm font-medium text-secondary-700 transition-colors hover:bg-neutral-100/80 hover:text-secondary-950"
            >
                {manageLabel}
            </Link>
        </div>
    );
}

function OverviewSkeleton() {
    return (
        <div
            role="status"
            className="grid items-start gap-6 xl:grid-cols-[minmax(0,1.35fr)_minmax(0,0.9fr)]"
        >
            <span className="sr-only">
                Loading speakers and committee members…
            </span>

            <SkeletonPanel rows={5} />
            <SkeletonPanel rows={4} />
        </div>
    );
}

function SkeletonPanel({ rows }: { rows: number }) {
    return (
        <div
            aria-hidden="true"
            className="overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)]"
        >
            <div className="border-b border-neutral-100 px-5 py-5 sm:px-6">
                <div className="h-7 w-36 animate-pulse rounded-lg bg-neutral-200" />
                <div className="mt-2.5 h-4 w-60 max-w-full animate-pulse rounded bg-neutral-100" />
            </div>
            <div className="divide-y divide-neutral-100">
                {Array.from({ length: rows }, (_, index) => (
                    <div
                        key={index}
                        className="flex items-center gap-4 px-5 py-4 sm:px-6"
                    >
                        <div className="size-9 animate-pulse rounded-full bg-primary-100" />
                        <div className="min-w-0 flex-1">
                            <div className="h-4 w-2/5 animate-pulse rounded bg-neutral-200" />
                            <div className="mt-2 h-3 w-3/5 animate-pulse rounded bg-neutral-100" />
                        </div>
                        <div className="h-5 w-16 animate-pulse rounded-full bg-neutral-100" />
                    </div>
                ))}
            </div>
        </div>
    );
}

function countLabel(count: number, singular: string): string {
    return `${count} ${count === 1 ? singular : `${singular}s`}`;
}
