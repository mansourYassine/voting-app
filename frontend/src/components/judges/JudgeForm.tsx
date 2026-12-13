import { type ReactNode } from "react";
import { useZodForm } from "../../lib/useZodForm";
import {
    createJudgeFormSchema,
    updateJudgeFormSchema,
} from "../../schemas/judge";
import { type JudgeInput, type JudgeUpdateInput } from "../../types/judge";
import Alert from "../ui/Alert";
import Button from "../ui/Button";
import CheckboxField from "../ui/CheckboxField";
import PasswordField from "../ui/PasswordField";
import TextField from "../ui/TextField";

const EMPTY_JUDGE: JudgeInput = {
    firstName: "",
    lastName: "",
    username: "",
    password: "",
};

interface NewJudgeFormProps {
    onSubmit: (values: JudgeInput) => Promise<void>;
    onCancel: () => void;
}

export function NewJudgeForm({ onSubmit, onCancel }: NewJudgeFormProps) {
    const { values, errors, formError, isSubmitting, setValue, handleSubmit } =
        useZodForm<JudgeInput>({
            schema: createJudgeFormSchema,
            initialValues: EMPTY_JUDGE,
            onSubmit,
        });

    return (
        <form noValidate onSubmit={handleSubmit} className="space-y-7">
            <FormSection legend="Name">
                <div className="grid gap-5 sm:grid-cols-2">
                    <TextField
                        id="firstName"
                        name="firstName"
                        label="First name"
                        value={values.firstName}
                        onChange={(event) =>
                            setValue("firstName", event.target.value)
                        }
                        error={errors.firstName}
                        autoComplete="given-name"
                        required
                    />
                    <TextField
                        id="lastName"
                        name="lastName"
                        label="Last name"
                        value={values.lastName}
                        onChange={(event) =>
                            setValue("lastName", event.target.value)
                        }
                        error={errors.lastName}
                        autoComplete="family-name"
                        required
                    />
                </div>
            </FormSection>

            <FormSection legend="Sign-in">
                <div className="grid gap-5 sm:grid-cols-2">
                    <TextField
                        id="username"
                        name="username"
                        label="Username"
                        value={values.username}
                        onChange={(event) =>
                            setValue("username", event.target.value)
                        }
                        error={errors.username}
                        hint="The judge uses it to sign in."
                        autoComplete="username"
                        autoCapitalize="none"
                        spellCheck={false}
                        required
                    />
                    <PasswordField
                        id="password"
                        name="password"
                        label="Password"
                        value={values.password}
                        onChange={(event) =>
                            setValue("password", event.target.value)
                        }
                        error={errors.password}
                        hint="At least 8 characters."
                        autoComplete="new-password"
                        required
                    />
                </div>
            </FormSection>

            <FormFooter
                formError={formError}
                errorTitle="Couldn't add this judge"
                isSubmitting={isSubmitting}
                submitLabel="Add judge"
                pendingLabel="Adding…"
                onCancel={onCancel}
            />
        </form>
    );
}

interface EditJudgeFormProps {
    initialValues: JudgeUpdateInput;
    onSubmit: (values: JudgeUpdateInput) => Promise<void>;
    onCancel: () => void;
}

export function EditJudgeForm({
    initialValues,
    onSubmit,
    onCancel,
}: EditJudgeFormProps) {
    const { values, errors, formError, isSubmitting, setValue, handleSubmit } =
        useZodForm<JudgeUpdateInput>({
            schema: updateJudgeFormSchema,
            initialValues,
            onSubmit,
        });

    return (
        <form noValidate onSubmit={handleSubmit} className="space-y-7">
            <FormSection legend="Name">
                <div className="grid gap-5 sm:grid-cols-2">
                    <TextField
                        id="firstName"
                        name="firstName"
                        label="First name"
                        value={values.firstName}
                        onChange={(event) =>
                            setValue("firstName", event.target.value)
                        }
                        error={errors.firstName}
                        autoComplete="given-name"
                        required
                    />
                    <TextField
                        id="lastName"
                        name="lastName"
                        label="Last name"
                        value={values.lastName}
                        onChange={(event) =>
                            setValue("lastName", event.target.value)
                        }
                        error={errors.lastName}
                        autoComplete="family-name"
                        required
                    />
                </div>
            </FormSection>

            <FormSection legend="Sign-in">
                <div className="grid gap-5 sm:grid-cols-2">
                    <TextField
                        id="username"
                        name="username"
                        label="Username"
                        value={values.username}
                        onChange={(event) =>
                            setValue("username", event.target.value)
                        }
                        error={errors.username}
                        hint="The judge uses it to sign in."
                        autoComplete="username"
                        autoCapitalize="none"
                        spellCheck={false}
                        required
                    />
                    <PasswordField
                        id="password"
                        name="password"
                        label="New password"
                        value={values.password ?? ""}
                        onChange={(event) =>
                            setValue("password", event.target.value)
                        }
                        error={errors.password}
                        hint="Leave blank to keep the current password."
                        autoComplete="new-password"
                    />
                </div>
                <CheckboxField
                    id="isActive"
                    label="Active"
                    description="Inactive judges keep their account but can't sign in."
                    checked={values.isActive}
                    onChange={(checked) => setValue("isActive", checked)}
                />
            </FormSection>

            <FormFooter
                formError={formError}
                errorTitle="Couldn't save this judge"
                isSubmitting={isSubmitting}
                submitLabel="Save changes"
                pendingLabel="Saving…"
                onCancel={onCancel}
            />
        </form>
    );
}

interface FormSectionProps {
    legend: string;
    children: ReactNode;
}

function FormSection({ legend, children }: FormSectionProps) {
    return (
        <div className="border-t border-neutral-100 pt-6 first:border-0 first:pt-0">
            <fieldset className="min-w-0">
                <legend className="text-xs font-semibold uppercase tracking-[0.14em] text-neutral-500">
                    {legend}
                </legend>
                <div className="mt-4 space-y-4">{children}</div>
            </fieldset>
        </div>
    );
}

interface FormFooterProps {
    formError: string | null;
    errorTitle: string;
    isSubmitting: boolean;
    submitLabel: string;
    pendingLabel: string;
    onCancel: () => void;
}

function FormFooter({
    formError,
    errorTitle,
    isSubmitting,
    submitLabel,
    pendingLabel,
    onCancel,
}: FormFooterProps) {
    return (
        <div className="space-y-4">
            {formError ? (
                <Alert tone="error" title={errorTitle}>
                    {formError}
                </Alert>
            ) : null}

            <div className="flex flex-wrap justify-end gap-2 border-t border-neutral-200 pt-5">
                <Button
                    variant="secondary"
                    onClick={onCancel}
                    disabled={isSubmitting}
                >
                    Cancel
                </Button>
                <Button type="submit" disabled={isSubmitting}>
                    {isSubmitting ? pendingLabel : submitLabel}
                </Button>
            </div>
        </div>
    );
}
