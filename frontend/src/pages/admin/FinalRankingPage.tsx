import { useMemo, useState, type DragEvent } from "react";
import { Navigate } from "react-router";
import {
    RiArrowDownLine,
    RiArrowUpLine,
    RiCheckboxCircleLine,
    RiDraggable,
    RiFileListLine,
    RiLockLine,
    RiSaveLine,
    RiSendPlaneLine,
    RiTrophyLine,
} from "@remixicon/react";
import { ApiError } from "../../api";
import CompetitionHeader from "../../competition/CompetitionHeader";
import CompetitionLoadingScreen from "../../competition/CompetitionLoadingScreen";
import { useCompetition } from "../../competition/useCompetition";
import { cn } from "../../lib/cn";
import { fullName } from "../../lib/format";
import { type AdminCompetitionState } from "../../types/voting";
import Alert from "../../components/ui/Alert";
import Avatar from "../../components/ui/Avatar";
import Badge from "../../components/ui/Badge";
import Button from "../../components/ui/Button";
import Dialog from "../../components/ui/Dialog";
import Panel from "../../components/ui/Panel";

/**
 * Standalone deliberation page where the admin orders every snapshot trainee.
 * The default order follows the results (raw total descending); the saved
 * order persists as a draft until the admin publishes it, after which the
 * ranking is locked and shown on the main screen.
 */
export default function FinalRankingPage() {
    const {
        state,
        status,
        error,
        saveRanking,
        publishRanking,
        reconnect,
    } = useCompetition();

    const adminState =
        state !== null && state.competition !== null
            ? (state as AdminCompetitionState)
            : null;
    const stage = adminState?.competition.stage ?? null;
    const isFinal = stage === "FINAL";

    const results = adminState?.results ?? null;
    const ranking = adminState?.ranking ?? null;

    const serverOrder = useMemo<number[]>(() => {
        if (ranking && ranking.length > 0) {
            return ranking.map((entry) => entry.trainee.id);
        }

        return (results ?? []).map((result) => result.trainee.id);
    }, [ranking, results]);

    const serverOrderKey = serverOrder.join(",");

    // Local edits are tagged with the server order they started from, so a
    // fresh server snapshot (save, reconnect, another admin) wins automatically.
    const [localOrder, setLocalOrder] = useState<{
        baseKey: string;
        ids: number[];
    }>({ baseKey: serverOrderKey, ids: serverOrder });
    const orderedIds = isFinal
        ? serverOrder
        : localOrder.baseKey === serverOrderKey
          ? localOrder.ids
          : serverOrder;
    const [draggingId, setDraggingId] = useState<number | null>(null);
    const [dragOverId, setDragOverId] = useState<number | null>(null);
    const [isSaving, setIsSaving] = useState(false);
    const [saveError, setSaveError] = useState<string | null>(null);
    const [savedOrderKey, setSavedOrderKey] = useState<string | null>(null);
    const [publishDialogOpen, setPublishDialogOpen] = useState(false);
    const [publishError, setPublishError] = useState<string | null>(null);
    const [isPublishing, setIsPublishing] = useState(false);

    const resultById = useMemo(
        () =>
            new Map(
                (results ?? []).map((result) => [result.trainee.id, result])
            ),
        [results]
    );

    if (state === null) {
        return (
            <CompetitionLoadingScreen
                status={status}
                error={error}
                onRetry={reconnect}
                message="Loading the final ranking…"
            />
        );
    }

    if (adminState === null) {
        return <Navigate to="/admin" replace />;
    }

    if (stage !== "DELIBERATION" && stage !== "FINAL") {
        return <Navigate to="/admin/voting-dashboard" replace />;
    }

    const orderedResults = orderedIds
        .map((id) => resultById.get(id))
        .filter((result): result is NonNullable<typeof result> => result !== undefined);
    const localOrderKey = orderedIds.join(",");
    const isDirty = localOrderKey !== serverOrderKey;
    const justSaved =
        !isFinal &&
        !isDirty &&
        savedOrderKey !== null &&
        savedOrderKey === localOrderKey;
    const hasSavedDraft = ranking !== null && ranking.length > 0;
    const hasCompleteDraft =
        hasSavedDraft &&
        results !== null &&
        results.length > 0 &&
        ranking.length === results.length;
    const canPublish =
        !isFinal &&
        hasCompleteDraft &&
        !isDirty &&
        !isSaving &&
        !isPublishing;
    const publishDisabledReason = !hasSavedDraft
        ? "Save a complete ranking draft before publishing."
        : !hasCompleteDraft
          ? "The saved draft must include every speaker."
          : isDirty
            ? "Save your changes before publishing."
            : undefined;

    function reorderTrainee(fromId: number, toId: number) {
        if (isSaving || isFinal || fromId === toId) {
            return;
        }

        const fromIndex = orderedIds.indexOf(fromId);
        const toIndex = orderedIds.indexOf(toId);

        if (fromIndex === -1 || toIndex === -1) {
            return;
        }

        const next = [...orderedIds];
        next.splice(fromIndex, 1);
        next.splice(toIndex, 0, fromId);

        setLocalOrder({ baseKey: serverOrderKey, ids: next });
        setSaveError(null);
        setSavedOrderKey(null);
    }

    function moveTrainee(traineeId: number, delta: number) {
        if (isSaving || isFinal) {
            return;
        }

        const index = orderedIds.indexOf(traineeId);
        const target = index + delta;

        if (index === -1 || target < 0 || target >= orderedIds.length) {
            return;
        }

        const next = [...orderedIds];
        [next[index], next[target]] = [next[target], next[index]];

        setLocalOrder({ baseKey: serverOrderKey, ids: next });
        setSaveError(null);
        setSavedOrderKey(null);
    }

    async function handleSaveDraft() {
        if (isSaving || isFinal) {
            return;
        }

        setSaveError(null);
        setIsSaving(true);

        try {
            const orderToSave = orderedIds;
            await saveRanking({ traineeIds: orderToSave });
            setSavedOrderKey(orderToSave.join(","));
        } catch (saveFailure: unknown) {
            setSaveError(
                saveFailure instanceof ApiError
                    ? saveFailure.message
                    : "Could not save the ranking draft."
            );
        } finally {
            setIsSaving(false);
        }
    }

    function openPublishDialog() {
        if (!canPublish) {
            return;
        }

        setPublishError(null);
        setPublishDialogOpen(true);
    }

    function closePublishDialog() {
        if (isPublishing) {
            return;
        }

        setPublishDialogOpen(false);
        setPublishError(null);
    }

    async function handlePublishRanking() {
        if (isPublishing || !canPublish) {
            return;
        }

        setPublishError(null);
        setIsPublishing(true);

        try {
            await publishRanking();
            setPublishDialogOpen(false);
        } catch (publishFailure: unknown) {
            setPublishError(
                publishFailure instanceof ApiError
                    ? publishFailure.message
                    : "Could not publish the final ranking."
            );
        } finally {
            setIsPublishing(false);
        }
    }

    function handleDragStart(
        event: DragEvent<HTMLLIElement>,
        traineeId: number
    ) {
        if (isSaving || isFinal) {
            event.preventDefault();
            return;
        }

        setDraggingId(traineeId);
        event.dataTransfer.effectAllowed = "move";
        event.dataTransfer.setData("text/plain", String(traineeId));
    }

    function handleDragOver(event: DragEvent<HTMLLIElement>, traineeId: number) {
        if (draggingId === null) {
            return;
        }

        event.preventDefault();
        event.dataTransfer.dropEffect = "move";

        if (dragOverId !== traineeId) {
            setDragOverId(traineeId);
        }
    }

    function handleDrop(event: DragEvent<HTMLLIElement>, traineeId: number) {
        event.preventDefault();

        const sourceId = draggingId ?? Number(event.dataTransfer.getData("text/plain"));

        if (Number.isFinite(sourceId) && sourceId > 0) {
            reorderTrainee(sourceId, traineeId);
        }

        setDraggingId(null);
        setDragOverId(null);
    }

    function handleDragEnd() {
        setDraggingId(null);
        setDragOverId(null);
    }

    return (
        <div className="flex min-h-dvh flex-col bg-neutral-100">
            <CompetitionHeader backTo={{ to: "/admin/voting-dashboard", label: "Dashboard" }} />

            <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8 sm:px-6 lg:px-10 lg:py-10">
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
                                Try again
                            </Button>
                        </Alert>
                    ) : null}
                </div>

                <section
                    aria-labelledby="ranking-title"
                    className="relative mt-5 overflow-hidden rounded-3xl bg-secondary-950 px-6 py-8 sm:px-9 sm:py-10"
                >
                    <div
                        aria-hidden="true"
                        className="pointer-events-none absolute -top-24 -right-16 size-72 rounded-full bg-primary-500/10 blur-3xl"
                    />
                    <div className="relative max-w-2xl">
                        <p className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/6 px-3 py-1 text-xs font-medium text-secondary-100">
                            {isFinal ? (
                                <RiLockLine
                                    aria-hidden="true"
                                    className="size-3.5 text-primary-300"
                                />
                            ) : (
                                <RiTrophyLine
                                    aria-hidden="true"
                                    className="size-3.5 text-primary-300"
                                />
                            )}
                            {isFinal
                                ? "Final ranking published"
                                : "Judges’ deliberation"}
                        </p>
                        <h1
                            id="ranking-title"
                            className="mt-5 font-display text-4xl leading-[1.04] font-semibold tracking-tight text-white sm:text-5xl"
                        >
                            {isFinal
                                ? "The final ranking is live."
                                : "Set the final ranking."}
                        </h1>
                        <p className="mt-4 max-w-xl text-sm leading-relaxed text-secondary-200 sm:text-base">
                            {isFinal
                                ? "The official order is locked and now showing on the main screen. Ties are resolved and no further edits are possible."
                                : "Speakers start sorted by total score. Drag a row or use the arrows to settle the official order, save the draft, then publish it to the main screen."}
                        </p>
                    </div>
                </section>

                <div className="mt-6 space-y-4">
                    {saveError ? (
                        <Alert tone="error" title="Couldn’t save the draft">
                            {saveError}
                        </Alert>
                    ) : null}

                    {isFinal ? (
                        <Alert
                            tone="success"
                            title="Final ranking published"
                        >
                            The official ranking is locked and live on the main
                            screen. The podium intro and full ranking stay
                            visible to the audience until the competition ends.
                        </Alert>
                    ) : justSaved ? (
                        <Alert tone="success" title="Draft ranking saved">
                            The order is stored. Publish it when you are ready
                            to reveal the winners on the main screen.
                        </Alert>
                    ) : null}
                </div>

                <Panel className="mt-4 overflow-hidden">
                    <div className="flex flex-col gap-4 border-b border-neutral-100 px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
                        <div>
                            <h2 className="font-display text-2xl font-semibold tracking-tight text-secondary-900">
                                Ranking order
                            </h2>
                            <p className="mt-1 text-sm leading-relaxed text-neutral-500">
                                {orderedResults.length} speaker
                                {orderedResults.length === 1 ? "" : "s"} · rank
                                1 is the winner.
                            </p>
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                            {isFinal ? (
                                <Badge tone="success">
                                    <RiLockLine
                                        aria-hidden="true"
                                        className="mr-1 size-3.5"
                                    />
                                    Published · locked
                                </Badge>
                            ) : (
                                <>
                                    {isDirty ? (
                                        <Badge tone="gold">
                                            Unsaved changes
                                        </Badge>
                                    ) : hasSavedDraft ? (
                                        <Badge tone="success">
                                            <RiCheckboxCircleLine
                                                aria-hidden="true"
                                                className="mr-1 size-3.5"
                                            />
                                            Draft saved
                                        </Badge>
                                    ) : (
                                        <Badge tone="neutral">
                                            Default order
                                        </Badge>
                                    )}
                                    <Button
                                        variant="secondary"
                                        onClick={() => {
                                            void handleSaveDraft();
                                        }}
                                        disabled={!isDirty || isSaving}
                                    >
                                        <RiSaveLine
                                            aria-hidden="true"
                                            className="size-4"
                                        />
                                        {isSaving ? "Saving…" : "Save draft"}
                                    </Button>
                                    <Button
                                        onClick={openPublishDialog}
                                        disabled={!canPublish}
                                        title={publishDisabledReason}
                                    >
                                        <RiSendPlaneLine
                                            aria-hidden="true"
                                            className="size-4"
                                        />
                                        Show final ranking
                                    </Button>
                                </>
                            )}
                        </div>
                    </div>

                    {orderedResults.length === 0 ? (
                        <p className="px-5 py-8 text-center text-sm text-neutral-600 sm:px-6">
                            No speakers are available to rank.
                        </p>
                    ) : (
                        <ol
                            aria-label={
                                isFinal
                                    ? "Final official ranking"
                                    : "Final ranking draft order"
                            }
                            className="divide-y divide-neutral-100"
                        >
                            {orderedResults.map((result, index) => {
                                const trainee = result.trainee;
                                const isDragging =
                                    !isFinal && draggingId === trainee.id;
                                const isDragOver =
                                    !isFinal && dragOverId === trainee.id;
                                const isFirst = index === 0;
                                const isLast = index === orderedResults.length - 1;

                                return (
                                    <li
                                        key={trainee.id}
                                        draggable={!isSaving && !isFinal}
                                        onDragStart={
                                            isFinal
                                                ? undefined
                                                : (event) =>
                                                      handleDragStart(
                                                          event,
                                                          trainee.id
                                                      )
                                        }
                                        onDragOver={
                                            isFinal
                                                ? undefined
                                                : (event) =>
                                                      handleDragOver(
                                                          event,
                                                          trainee.id
                                                      )
                                        }
                                        onDrop={
                                            isFinal
                                                ? undefined
                                                : (event) =>
                                                      handleDrop(
                                                          event,
                                                          trainee.id
                                                      )
                                        }
                                        onDragEnd={
                                            isFinal
                                                ? undefined
                                                : handleDragEnd
                                        }
                                        className={cn(
                                            "flex items-center gap-3 px-4 py-3.5 transition-colors sm:gap-4 sm:px-6",
                                            isDragging && "opacity-50",
                                            isDragOver &&
                                                "bg-primary-50 ring-1 ring-primary-300 ring-inset",
                                            isFinal &&
                                                index < 3 &&
                                                "bg-primary-50/50"
                                        )}
                                    >
                                        {isFinal ? null : (
                                            <span
                                                aria-hidden="true"
                                                title="Drag to reorder"
                                                className={cn(
                                                    "hidden shrink-0 text-neutral-400 sm:block",
                                                    isSaving
                                                        ? "cursor-not-allowed"
                                                        : "cursor-grab active:cursor-grabbing"
                                                )}
                                            >
                                                <RiDraggable className="size-5" />
                                            </span>
                                        )}

                                        <span
                                            aria-label={`Rank ${index + 1}`}
                                            className={cn(
                                                "grid size-10 shrink-0 place-items-center rounded-xl font-display text-lg font-semibold tabular-nums",
                                                index < 3
                                                    ? "bg-primary-100 text-primary-900"
                                                    : "bg-neutral-100 text-neutral-600"
                                            )}
                                        >
                                            {index + 1}
                                        </span>

                                        <Avatar
                                            firstName={trainee.firstName}
                                            lastName={trainee.lastName}
                                            photoUrl={trainee.photoUrl}
                                            alt={fullName(trainee)}
                                            size="lg"
                                        />

                                        <div className="min-w-0 flex-1">
                                            <p className="truncate font-display text-lg leading-snug font-semibold text-secondary-900">
                                                {fullName(trainee)}
                                            </p>
                                            <p className="mt-0.5 truncate text-sm text-neutral-600">
                                                {trainee.fieldOfStudy}
                                            </p>
                                            <p className="mt-0.5 truncate text-xs text-neutral-500">
                                                {trainee.pole} ·{" "}
                                                {trainee.academicYear}
                                            </p>
                                        </div>

                                        <p className="hidden shrink-0 font-display text-2xl leading-none font-semibold text-secondary-900 tabular-nums sm:block">
                                            {result.total}
                                            <span className="ml-0.5 text-xs font-medium text-neutral-500">
                                                /100
                                            </span>
                                        </p>

                                        {isFinal ? null : (
                                            <div className="flex shrink-0 flex-col gap-1 sm:flex-row sm:items-center">
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    className="px-2"
                                                    aria-label={`Move ${fullName(trainee)} up`}
                                                    title="Move up"
                                                    onClick={() =>
                                                        moveTrainee(
                                                            trainee.id,
                                                            -1
                                                        )
                                                    }
                                                    disabled={
                                                        isFirst || isSaving
                                                    }
                                                >
                                                    <RiArrowUpLine
                                                        aria-hidden="true"
                                                        className="size-4"
                                                    />
                                                </Button>
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    className="px-2"
                                                    aria-label={`Move ${fullName(trainee)} down`}
                                                    title="Move down"
                                                    onClick={() =>
                                                        moveTrainee(
                                                            trainee.id,
                                                            1
                                                        )
                                                    }
                                                    disabled={
                                                        isLast || isSaving
                                                    }
                                                >
                                                    <RiArrowDownLine
                                                        aria-hidden="true"
                                                        className="size-4"
                                                    />
                                                </Button>
                                            </div>
                                        )}
                                    </li>
                                );
                            })}
                        </ol>
                    )}

                    <div className="flex items-start gap-2 border-t border-neutral-100 bg-neutral-50/70 px-5 py-3.5 text-xs text-neutral-500 sm:px-6">
                        {isFinal ? (
                            <RiLockLine
                                aria-hidden="true"
                                className="mt-0.5 size-4 shrink-0"
                            />
                        ) : (
                            <RiFileListLine
                                aria-hidden="true"
                                className="mt-0.5 size-4 shrink-0"
                            />
                        )}
                        {isFinal
                            ? "This ranking is published and locked. It stays on the main screen until the competition ends."
                            : canPublish
                              ? "The saved draft is complete. Publish it when you are ready to reveal the winners on the main screen."
                              : publishDisabledReason ??
                                "Save the complete ranking before publishing."}
                    </div>
                </Panel>
            </main>

            <Dialog
                open={publishDialogOpen}
                title="Publish the final ranking?"
                description="The official ranking will appear on the main screen, starting with an animated top-3 podium before the full ordered list. Publishing locks the ranking permanently."
                onClose={closePublishDialog}
            >
                <div className="mt-5 space-y-4">
                    {publishError ? (
                        <Alert
                            tone="error"
                            title="Couldn’t publish the ranking"
                        >
                            {publishError}
                        </Alert>
                    ) : null}

                    <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                        <Button
                            variant="secondary"
                            onClick={closePublishDialog}
                            disabled={isPublishing}
                        >
                            Cancel
                        </Button>
                        <Button
                            onClick={() => {
                                void handlePublishRanking();
                            }}
                            disabled={isPublishing || !canPublish}
                        >
                            <RiSendPlaneLine
                                aria-hidden="true"
                                className="size-4"
                            />
                            {isPublishing
                                ? "Publishing…"
                                : "Show final ranking"}
                        </Button>
                    </div>
                </div>
            </Dialog>
        </div>
    );
}
