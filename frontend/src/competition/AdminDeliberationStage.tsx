import { Link } from "react-router";
import {
    RiArrowRightLine,
    RiFileListLine,
    RiHourglassLine,
    RiTrophyLine,
} from "@remixicon/react";
import { buttonClasses } from "../lib/button-styles";
import { fullName } from "../lib/format";
import { type AdminCompetitionState } from "../types/voting";
import Avatar from "../components/ui/Avatar";
import Badge from "../components/ui/Badge";
import Panel from "../components/ui/Panel";

interface AdminDeliberationStageProps {
    state: AdminCompetitionState;
}

/**
 * DELIBERATION dashboard stage: the competition is paused while the admin
 * settles the final ranking order from the completed results.
 */
export default function AdminDeliberationStage({
    state,
}: AdminDeliberationStageProps) {
    const results = state.results ?? [];
    const rankingDraft = state.ranking;
    const hasCompleteDraft =
        rankingDraft !== null && rankingDraft.length === results.length;

    return (
        <div className="space-y-6">
            <section
                aria-labelledby="deliberation-title"
                className="relative overflow-hidden rounded-3xl bg-secondary-950 px-6 py-8 sm:px-9 sm:py-10 lg:px-11 lg:py-12"
            >
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -top-24 -right-16 size-72 rounded-full bg-primary-500/10 blur-3xl"
                />
                <div className="relative max-w-2xl">
                    <p className="inline-flex items-center gap-2 rounded-full border border-primary-400/30 bg-primary-500/10 px-3 py-1 text-xs font-medium text-primary-200">
                        <RiHourglassLine
                            aria-hidden="true"
                            className="size-3.5"
                        />
                        Judges’ deliberation
                    </p>
                    <h1
                        id="deliberation-title"
                        className="mt-5 font-display text-4xl leading-[1.04] font-semibold tracking-tight text-white sm:text-5xl"
                    >
                        The judges are deliberating.
                    </h1>
                    <p className="mt-4 max-w-lg text-sm leading-relaxed text-secondary-200 sm:text-base">
                        Every speaker has completed. Review the results, settle
                        any ties, and set the official final ranking. The main
                        screen shows the deliberation notice while you work.
                    </p>
                    <p className="mt-6 text-sm text-secondary-300">
                        {results.length} speaker
                        {results.length === 1 ? "" : "s"} to rank · ranking is
                        not published yet.
                    </p>
                </div>
            </section>

            <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
                <Panel className="overflow-hidden border-primary-200 bg-primary-50">
                    <div className="p-5 sm:p-6">
                        <Badge tone="gold">Final ranking draft</Badge>
                        <h2 className="mt-3 font-display text-2xl font-semibold tracking-tight text-secondary-900">
                            {hasCompleteDraft
                                ? "Draft ranking saved"
                                : "Set the official order"}
                        </h2>
                        <p className="mt-2 text-sm leading-relaxed text-primary-900/80">
                            {hasCompleteDraft
                                ? "Your draft order is complete and stored. Open the ranking page to review it and publish the final ranking to the main screen."
                                : "Speakers start sorted by total score. Drag to reorder or use the move buttons, save the draft, then publish the final ranking."}
                        </p>
                        <Link
                            to="/admin/voting-dashboard/ranking"
                            className={buttonClasses("primary", "md", "mt-5 w-full")}
                        >
                            <RiTrophyLine
                                aria-hidden="true"
                                className="size-4"
                            />
                            Open final ranking
                            <RiArrowRightLine
                                aria-hidden="true"
                                className="size-4"
                            />
                        </Link>
                    </div>
                    <div className="flex items-start gap-2 border-t border-primary-200/70 px-5 py-3.5 text-xs text-primary-900/70 sm:px-6">
                        <RiFileListLine
                            aria-hidden="true"
                            className="mt-0.5 size-4 shrink-0"
                        />
                        Ranking changes are saved as a private draft until they
                        are published.
                    </div>
                </Panel>

                <Panel className="overflow-hidden">
                    <div className="flex items-start justify-between gap-4 border-b border-neutral-100 px-5 py-5 sm:px-6">
                        <div>
                            <h2 className="font-display text-2xl font-semibold tracking-tight text-secondary-900">
                                Results overview
                            </h2>
                            <p className="mt-1 text-sm leading-relaxed text-neutral-500">
                                Sorted by total score, highest first. Totals are
                                rounded for display.
                            </p>
                        </div>
                        <Badge tone="navy">
                            {results.length} speaker
                            {results.length === 1 ? "" : "s"}
                        </Badge>
                    </div>

                    {results.length === 0 ? (
                        <p className="px-5 py-6 text-sm text-neutral-600 sm:px-6">
                            No results are available for this competition.
                        </p>
                    ) : (
                        <ul className="divide-y divide-neutral-100">
                            {results.map((result) => (
                                <li
                                    key={result.trainee.id}
                                    className="flex items-center gap-3.5 px-5 py-4 sm:gap-4 sm:px-6"
                                >
                                    <Avatar
                                        firstName={result.trainee.firstName}
                                        lastName={result.trainee.lastName}
                                        photoUrl={result.trainee.photoUrl}
                                        alt={fullName(result.trainee)}
                                    />
                                    <div className="min-w-0 flex-1">
                                        <p className="truncate font-display text-lg leading-snug font-semibold text-secondary-900">
                                            {fullName(result.trainee)}
                                        </p>
                                        <p className="mt-0.5 truncate text-sm text-neutral-600">
                                            {result.trainee.fieldOfStudy}
                                        </p>
                                    </div>
                                    <p className="shrink-0 font-display text-2xl leading-none font-semibold text-secondary-900 tabular-nums">
                                        {result.total}
                                        <span className="ml-0.5 text-xs font-medium text-neutral-500">
                                            /100
                                        </span>
                                    </p>
                                </li>
                            ))}
                        </ul>
                    )}
                </Panel>
            </div>
        </div>
    );
}
