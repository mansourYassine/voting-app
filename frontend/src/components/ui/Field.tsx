import type { ReactNode } from "react";
import { cn } from "../../lib/cn";

interface FieldProps {
    id: string;
    label: string;
    error?: string;
    hint?: string;
    className?: string;
    children: ReactNode;
}

export default function Field({
    id,
    label,
    error,
    hint,
    className,
    children,
}: FieldProps) {
    return (
        <div className={cn("flex flex-col gap-1.5", className)}>
            <label htmlFor={id} className="text-sm font-medium text-neutral-800">
                {label}
            </label>
            {children}
            {hint && !error ? (
                <p id={`${id}-hint`} className="text-xs text-neutral-500">
                    {hint}
                </p>
            ) : null}
            {error ? (
                <p id={`${id}-error`} className="text-xs font-medium text-danger">
                    {error}
                </p>
            ) : null}
        </div>
    );
}
