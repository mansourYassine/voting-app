import type { InputHTMLAttributes } from "react";
import { cn } from "../../lib/cn";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
    invalid?: boolean;
}

const BASE =
    "h-11 w-full rounded-xl border bg-white px-3.5 text-sm text-neutral-900 transition-colors " +
    "placeholder:text-neutral-500 focus:outline-none focus:ring-4 " +
    "disabled:cursor-not-allowed disabled:bg-neutral-50 disabled:text-neutral-500";

export default function Input({ className, invalid = false, ...props }: InputProps) {
    return (
        <input
            aria-invalid={invalid || undefined}
            className={cn(
                BASE,
                invalid
                    ? "border-danger focus:border-danger focus:ring-danger-light"
                    : "border-neutral-300 focus:border-secondary-500 focus:ring-secondary-100",
                className
            )}
            {...props}
        />
    );
}
