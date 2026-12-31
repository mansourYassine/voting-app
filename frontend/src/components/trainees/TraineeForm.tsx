import { useEffect, useState, type ChangeEvent } from "react";
import { RiUploadLine } from "@remixicon/react";
import { ACADEMIC_YEAR_OPTIONS, POLE_OPTIONS } from "../../constants";
import { prepareTraineePhoto } from "../../lib/image";
import { useZodForm } from "../../lib/useZodForm";
import { traineeFormSchema } from "../../schemas/trainee";
import { type TraineeInput, type TraineePayload } from "../../types/trainee";
import { buttonClasses } from "../../lib/button-styles";
import Alert from "../ui/Alert";
import Avatar from "../ui/Avatar";
import Button from "../ui/Button";
import SelectField from "../ui/SelectField";
import TextField from "../ui/TextField";

const EMPTY_TRAINEE: TraineeInput = {
    firstName: "",
    lastName: "",
    fieldOfStudy: "",
    pole: "",
    academicYear: "",
};

interface TraineeFormProps {
    initialValues?: TraineeInput;
    initialPhotoUrl?: string | null;
    submitLabel: string;
    onSubmit: (payload: TraineePayload) => Promise<void>;
    onCancel: () => void;
}

export default function TraineeForm({
    initialValues = EMPTY_TRAINEE,
    initialPhotoUrl = null,
    submitLabel,
    onSubmit,
    onCancel,
}: TraineeFormProps) {
    const [selectedPhoto, setSelectedPhoto] = useState<{
        file: File;
        url: string;
    } | null>(null);
    const [removePhoto, setRemovePhoto] = useState(false);
    const [photoError, setPhotoError] = useState<string | null>(null);
    const [isPreparingPhoto, setIsPreparingPhoto] = useState(false);

    const photoFile = selectedPhoto?.file ?? null;

    useEffect(() => {
        if (!selectedPhoto) {
            return;
        }

        return () => URL.revokeObjectURL(selectedPhoto.url);
    }, [selectedPhoto]);

    const { values, errors, formError, isSubmitting, setValue, handleSubmit } =
        useZodForm<TraineeInput>({
            schema: traineeFormSchema,
            initialValues,
            onSubmit: async (parsed) => {
                await onSubmit({
                    ...parsed,
                    photoFile,
                    removePhoto: removePhoto || undefined,
                });
            },
        });

    const hasPhoto = selectedPhoto !== null || (initialPhotoUrl !== null && !removePhoto);
    const visiblePhotoUrl = selectedPhoto
        ? selectedPhoto.url
        : removePhoto
          ? null
          : initialPhotoUrl;
    const isBusy = isSubmitting || isPreparingPhoto;

    async function handlePhotoChange(event: ChangeEvent<HTMLInputElement>) {
        const file = event.target.files?.[0];
        event.target.value = "";

        if (!file) {
            return;
        }

        setPhotoError(null);
        setIsPreparingPhoto(true);

        try {
            const prepared = await prepareTraineePhoto(file);

            setSelectedPhoto({
                file: prepared,
                url: URL.createObjectURL(prepared),
            });
            setRemovePhoto(false);
        } catch (error: unknown) {
            setPhotoError(
                error instanceof Error
                    ? error.message
                    : "This photo could not be prepared."
            );
        } finally {
            setIsPreparingPhoto(false);
        }
    }

    function handleRemovePhoto() {
        setSelectedPhoto(null);
        setRemovePhoto(true);
        setPhotoError(null);
    }

    return (
        <form noValidate onSubmit={handleSubmit} className="space-y-6">
            <div className="flex flex-wrap items-center gap-4 border-b border-neutral-200 pb-5">
                <Avatar
                    firstName={values.firstName}
                    lastName={values.lastName}
                    photoUrl={visiblePhotoUrl}
                    size="lg"
                    className="size-20 text-lg"
                    alt=""
                />
                <div className="min-w-0 flex-1 space-y-2">
                    <p className="text-sm font-medium text-neutral-900">Photo</p>
                    <div className="flex flex-wrap items-center gap-2">
                        <label
                            className={buttonClasses(
                                "secondary",
                                "sm",
                                `relative cursor-pointer focus-within:ring-2 focus-within:ring-primary-300 ${
                                    isBusy ? "pointer-events-none opacity-60" : ""
                                }`
                            )}
                        >
                            <RiUploadLine aria-hidden="true" className="size-4" />
                            {hasPhoto ? "Change photo" : "Choose photo"}
                            <input
                                type="file"
                                accept="image/jpeg,image/png,image/webp"
                                className="sr-only"
                                onChange={(event) => void handlePhotoChange(event)}
                                disabled={isBusy}
                            />
                        </label>
                        {hasPhoto && !isBusy ? (
                            <Button
                                variant="ghost"
                                size="sm"
                                className="text-danger hover:bg-danger-light"
                                onClick={handleRemovePhoto}
                            >
                                Remove photo
                            </Button>
                        ) : null}
                        {isPreparingPhoto ? (
                            <span className="text-xs text-neutral-500">
                                Preparing photo…
                            </span>
                        ) : null}
                    </div>
                    {photoError ? (
                        <p role="alert" className="text-sm text-danger">
                            {photoError}
                        </p>
                    ) : (
                        <p className="text-xs text-neutral-500">
                            JPEG, PNG or WebP, up to 5 MB. Large photos are resized
                            automatically.
                        </p>
                    )}
                </div>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
                <TextField
                    id="firstName"
                    name="firstName"
                    label="First name"
                    value={values.firstName}
                    onChange={(event) => setValue("firstName", event.target.value)}
                    error={errors.firstName}
                    autoComplete="given-name"
                    required
                />
                <TextField
                    id="lastName"
                    name="lastName"
                    label="Last name"
                    value={values.lastName}
                    onChange={(event) => setValue("lastName", event.target.value)}
                    error={errors.lastName}
                    autoComplete="family-name"
                    required
                />
                <TextField
                    id="fieldOfStudy"
                    name="fieldOfStudy"
                    label="Field of study"
                    value={values.fieldOfStudy}
                    onChange={(event) => setValue("fieldOfStudy", event.target.value)}
                    error={errors.fieldOfStudy}
                    className="sm:col-span-2"
                    required
                />
                <SelectField
                    id="pole"
                    name="pole"
                    label="Pole"
                    value={values.pole}
                    onChange={(event) => setValue("pole", event.target.value)}
                    error={errors.pole}
                    placeholder="Select a pole"
                    required
                >
                    {withCurrentValue(POLE_OPTIONS, values.pole).map((option) => (
                        <option key={option} value={option}>
                            {option}
                        </option>
                    ))}
                </SelectField>
                <SelectField
                    id="academicYear"
                    name="academicYear"
                    label="Academic year"
                    value={values.academicYear}
                    onChange={(event) => setValue("academicYear", event.target.value)}
                    error={errors.academicYear}
                    placeholder="Select a year"
                    required
                >
                    {withCurrentValue(ACADEMIC_YEAR_OPTIONS, values.academicYear).map(
                        (option) => (
                            <option key={option} value={option}>
                                {option}
                            </option>
                        )
                    )}
                </SelectField>
            </div>

            {formError ? (
                <Alert tone="error" title="Couldn't save this trainee">
                    {formError}
                </Alert>
            ) : null}

            <div className="flex flex-wrap justify-end gap-2 border-t border-neutral-200 pt-5">
                <Button variant="secondary" onClick={onCancel} disabled={isSubmitting}>
                    Cancel
                </Button>
                <Button type="submit" disabled={isBusy}>
                    {isSubmitting ? "Saving…" : submitLabel}
                </Button>
            </div>
        </form>
    );
}

/**
 * Older records may hold values that are no longer in the option lists. Keep
 * the current value selectable instead of silently clearing it.
 */
function withCurrentValue(options: readonly string[], current: string): string[] {
    const values = [...options];

    if (current && !values.includes(current)) {
        values.unshift(current);
    }

    return values;
}
