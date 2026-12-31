import { useMemo, type CSSProperties } from "react";
import Alert from "../components/ui/Alert";
import Button from "../components/ui/Button";
import { roundedAverage } from "../lib/scoring";
import { useZodForm } from "../lib/useZodForm";
import {
    createVoteFormSchema,
    voteFieldName,
    type VoteFormValues,
} from "../schemas/voting";
import {
    type Criterion,
    type OwnVote,
    type SubmitVoteInput,
} from "../types/voting";

interface VotingFormProps {
    criteria: Criterion[];
    initialVote?: OwnVote | null;
    submitLabel: string;
    onSubmit: (input: SubmitVoteInput) => Promise<void>;
    onCancel?: () => void;
}

function buildInitialValues(
    criteria: Criterion[],
    initialVote: OwnVote | null | undefined
): VoteFormValues {
    const pointsByCriterion = new Map(
        (initialVote?.scores ?? []).map((score) => [
            score.criterionId,
            score.points,
        ])
    );
    const values: VoteFormValues = {};

    for (const criterion of criteria) {
        const points = pointsByCriterion.get(criterion.id);
        values[voteFieldName(criterion.id)] = String(points ?? 0);
    }

    return values;
}

function currentPoints(
    criteria: Criterion[],
    values: VoteFormValues
): number[] {
    return criteria
        .map((criterion) => values[voteFieldName(criterion.id)] ?? "")
        .filter((value) => /^\d+$/.test(value))
        .map((value) => Number(value))
        .filter((points) => points >= 0 && points <= 20);
}

export default function VotingForm({
    criteria,
    initialVote = null,
    submitLabel,
    onSubmit,
    onCancel,
}: VotingFormProps) {
    const sortedCriteria = useMemo(
        () => [...criteria].sort((a, b) => a.position - b.position),
        [criteria]
    );
    const schema = useMemo(
        () => createVoteFormSchema(sortedCriteria),
        [sortedCriteria]
    );
    const initialValues = useMemo(
        () => buildInitialValues(sortedCriteria, initialVote),
        [sortedCriteria, initialVote]
    );

    const { values, errors, formError, isSubmitting, setValue, handleSubmit } =
        useZodForm<VoteFormValues>({
            schema,
            initialValues,
            onSubmit: async (parsed) => {
                await onSubmit({
                    scores: sortedCriteria.map((criterion) => ({
                        criterionId: criterion.id,
                        points: Number(parsed[voteFieldName(criterion.id)]),
                    })),
                });
            },
        });

    const points = currentPoints(sortedCriteria, values);
    const hasAllScores = points.length === sortedCriteria.length;
    const average = hasAllScores ? roundedAverage(points) : null;

    return (
        <form noValidate onSubmit={handleSubmit} className="space-y-5">
            <p className="text-xs leading-relaxed text-neutral-500">
                Drag each slider to score the speaker. Sliders start at 0;
                every criterion uses a whole number from 0 to 20.
            </p>

            <div className="space-y-3">
                {sortedCriteria.map((criterion, index) => {
                    const field = voteFieldName(criterion.id);
                    const error = errors[field];
                    const hintId = `${field}-hint`;
                    const errorId = `${field}-error`;
                    const fieldValue = values[field] ?? "0";
                    const numericValue = Number(fieldValue);
                    const progress = `${(numericValue / 20) * 100}%`;

                    return (
                        <div
                            key={criterion.id}
                            className="rounded-2xl border border-neutral-200 bg-neutral-50/70 p-4"
                        >
                            <div className="flex items-start justify-between gap-4">
                                <div className="min-w-0">
                                    <label
                                        htmlFor={field}
                                        className="flex items-center gap-2.5 text-sm font-medium text-neutral-900"
                                    >
                                        <span className="grid size-6 shrink-0 place-items-center rounded-full bg-secondary-100 text-xs font-semibold text-secondary-800">
                                            {index + 1}
                                        </span>
                                        <span>{criterion.name}</span>
                                    </label>
                                    <p
                                        id={hintId}
                                        className="mt-1 pl-8 text-xs text-neutral-500"
                                    >
                                        Score out of 20
                                    </p>
                                </div>
                                <p
                                    aria-hidden="true"
                                    className="shrink-0 font-display text-3xl leading-none font-semibold text-secondary-900 tabular-nums"
                                >
                                    {numericValue}
                                    <span className="ml-0.5 text-sm font-medium text-neutral-500">
                                        /20
                                    </span>
                                </p>
                            </div>
                            <div className="mt-3 pl-8">
                                <input
                                    id={field}
                                    name={field}
                                    type="range"
                                    min={0}
                                    max={20}
                                    step={1}
                                    value={fieldValue}
                                    onChange={(event) =>
                                        setValue(field, event.target.value)
                                    }
                                    aria-valuetext={`${numericValue} out of 20`}
                                    aria-describedby={
                                        error ? errorId : hintId
                                    }
                                    className="voting-range block w-full"
                                    style={
                                        {
                                            "--range-progress": progress,
                                        } as CSSProperties
                                    }
                                />
                                <div
                                    aria-hidden="true"
                                    className="mt-1 flex justify-between text-[11px] font-medium text-neutral-400"
                                >
                                    {[0, 5, 10, 15, 20].map((tick) => (
                                        <span key={tick}>{tick}</span>
                                    ))}
                                </div>
                            </div>
                            {error ? (
                                <p
                                    id={errorId}
                                    role="alert"
                                    className="mt-2 pl-8 text-xs font-medium text-danger"
                                >
                                    {error}
                                </p>
                            ) : null}
                        </div>
                    );
                })}
            </div>

            <div className="flex items-center justify-between gap-4 rounded-2xl border border-primary-200 bg-primary-50 px-5 py-4">
                <div>
                    <p className="text-sm font-medium text-primary-900">
                        Average score
                    </p>
                    <p className="mt-0.5 text-xs text-primary-800/80">
                        {hasAllScores
                            ? "Rounded to the nearest whole number out of 20"
                            : "Score every criterion to see the average"}
                    </p>
                </div>
                <p className="font-display text-4xl leading-none font-semibold text-primary-900">
                    {average ?? "–"}
                    <span className="ml-0.5 text-lg font-medium text-primary-800/70">
                        /20
                    </span>
                </p>
            </div>

            {formError ? (
                <Alert tone="error" title="Couldn’t save your vote">
                    {formError}
                </Alert>
            ) : null}

            <div className="flex flex-wrap justify-end gap-2 border-t border-neutral-200 pt-5">
                {onCancel ? (
                    <Button
                        variant="secondary"
                        onClick={onCancel}
                        disabled={isSubmitting}
                    >
                        Cancel
                    </Button>
                ) : null}
                <Button type="submit" disabled={isSubmitting}>
                    {isSubmitting ? "Saving…" : submitLabel}
                </Button>
            </div>
        </form>
    );
}
