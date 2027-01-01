import { useCallback, useRef, useState, type FormEvent } from "react";
import { type ZodError, type ZodType } from "zod";
import { ApiError } from "../api";
import { type FieldError } from "../types/api";

type FieldErrors = Record<string, string>;

interface UseZodFormOptions<T extends object> {
    schema: ZodType<T>;
    initialValues: T;
    onSubmit: (values: T) => Promise<void>;
}

/**
 * Minimal form controller: validates with the same Zod schema the API uses,
 * focuses the first invalid field, and merges server-side field errors.
 */
export function useZodForm<T extends object>({
    schema,
    initialValues,
    onSubmit,
}: UseZodFormOptions<T>) {
    const [values, setValues] = useState<T>(initialValues);
    const [errors, setErrors] = useState<FieldErrors>({});
    const [formError, setFormError] = useState<string | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const submittingRef = useRef(false);

    const setValue = useCallback(<K extends keyof T>(field: K, value: T[K]) => {
        setValues((current) => ({ ...current, [field]: value }));
        setErrors((current) => {
            const key = String(field);

            if (!(key in current)) {
                return current;
            }

            const next = { ...current };
            delete next[key];
            return next;
        });
        setFormError(null);
    }, []);

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        if (submittingRef.current) {
            return;
        }

        const form = event.currentTarget;
        setFormError(null);

        const result = schema.safeParse(values);

        if (!result.success) {
            const fieldErrors = zodIssuesToFieldErrors(result.error);
            setErrors(fieldErrors);
            focusFirstError(form, fieldErrors);
            return;
        }

        const parsedValues = result.data;

        setErrors({});
        submittingRef.current = true;
        setIsSubmitting(true);

        async function submit() {
            try {
                await onSubmit(parsedValues);
            } catch (error: unknown) {
                if (error instanceof ApiError && error.fieldErrors.length > 0) {
                    const fieldErrors = apiErrorsToFieldErrors(error.fieldErrors);
                    setErrors(fieldErrors);
                    focusFirstError(form, fieldErrors);
                    return;
                }

                setFormError(errorMessage(error));
            } finally {
                submittingRef.current = false;
                setIsSubmitting(false);
            }
        }

        void submit();
    };

    return { values, errors, formError, isSubmitting, setValue, handleSubmit };
}

function zodIssuesToFieldErrors(error: ZodError): FieldErrors {
    return error.issues.reduce<FieldErrors>((fieldErrors, issue) => {
        const field = issue.path.map(String).join(".");

        if (field && !(field in fieldErrors)) {
            fieldErrors[field] = issue.message;
        }

        return fieldErrors;
    }, {});
}

function apiErrorsToFieldErrors(fieldErrors: FieldError[]): FieldErrors {
    return fieldErrors.reduce<FieldErrors>((result, fieldError) => {
        if (!(fieldError.field in result)) {
            result[fieldError.field] = fieldError.message;
        }

        return result;
    }, {});
}

function focusFirstError(form: HTMLFormElement, fieldErrors: FieldErrors): void {
    const firstField = Object.keys(fieldErrors)[0];

    if (!firstField) {
        return;
    }

    const element = form.elements.namedItem(firstField);

    if (element instanceof HTMLElement) {
        element.focus();
    }
}

function errorMessage(error: unknown): string {
    if (error instanceof ApiError) {
        return error.message;
    }

    return "Something went wrong. Please try again.";
}
