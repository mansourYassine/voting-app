import type { InputHTMLAttributes } from "react";
import Field from "./Field";
import Input from "./Input";

interface TextFieldProps extends InputHTMLAttributes<HTMLInputElement> {
    id: string;
    label: string;
    error?: string;
    hint?: string;
}

export default function TextField({
    id,
    label,
    error,
    hint,
    className,
    ...props
}: TextFieldProps) {
    const describedBy = error ? `${id}-error` : hint ? `${id}-hint` : undefined;

    return (
        <Field id={id} label={label} error={error} hint={hint} className={className}>
            <Input
                id={id}
                invalid={Boolean(error)}
                aria-describedby={describedBy}
                {...props}
            />
        </Field>
    );
}
