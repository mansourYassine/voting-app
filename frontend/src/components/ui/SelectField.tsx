import type { ReactNode, SelectHTMLAttributes } from "react";
import Field from "./Field";
import Select from "./Select";

interface SelectFieldProps extends SelectHTMLAttributes<HTMLSelectElement> {
    id: string;
    label: string;
    error?: string;
    hint?: string;
    placeholder?: string;
    children: ReactNode;
}

export default function SelectField({
    id,
    label,
    error,
    hint,
    placeholder,
    className,
    children,
    ...props
}: SelectFieldProps) {
    const describedBy = error ? `${id}-error` : hint ? `${id}-hint` : undefined;

    return (
        <Field id={id} label={label} error={error} hint={hint} className={className}>
            <Select
                id={id}
                invalid={Boolean(error)}
                aria-describedby={describedBy}
                {...props}
            >
                {placeholder ? (
                    <option value="" disabled>
                        {placeholder}
                    </option>
                ) : null}
                {children}
            </Select>
        </Field>
    );
}
