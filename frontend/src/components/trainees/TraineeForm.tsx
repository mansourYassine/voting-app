import { ACADEMIC_YEAR_OPTIONS, POLE_OPTIONS } from "../../constants";
import { useZodForm } from "../../lib/useZodForm";
import { traineeFormSchema } from "../../schemas/trainee";
import { type TraineeInput } from "../../types/trainee";
import Alert from "../ui/Alert";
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
    submitLabel: string;
    onSubmit: (values: TraineeInput) => Promise<void>;
    onCancel: () => void;
}

export default function TraineeForm({
    initialValues = EMPTY_TRAINEE,
    submitLabel,
    onSubmit,
    onCancel,
}: TraineeFormProps) {
    const { values, errors, formError, isSubmitting, setValue, handleSubmit } =
        useZodForm<TraineeInput>({
            schema: traineeFormSchema,
            initialValues,
            onSubmit,
        });

    return (
        <form noValidate onSubmit={handleSubmit} className="space-y-6">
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
                <Button type="submit" disabled={isSubmitting}>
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
