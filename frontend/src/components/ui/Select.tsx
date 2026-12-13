import type { SelectHTMLAttributes } from "react";
import { RiArrowDownSLine } from "@remixicon/react";
import { cn } from "../../lib/cn";

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
    invalid?: boolean;
}

const BASE =
    "h-11 w-full appearance-none rounded-xl border bg-white pr-10 pl-3.5 text-sm text-neutral-900 " +
    "transition-colors focus:outline-none focus:ring-4 " +
    "disabled:cursor-not-allowed disabled:bg-neutral-50 disabled:text-neutral-500";

export default function Select({ className, invalid = false, ...props }: SelectProps) {
    const isPlaceholder = props.value === "";

    return (
        <div className="relative">
            <select
                aria-invalid={invalid || undefined}
                className={cn(
                    BASE,
                    isPlaceholder && "text-neutral-500",
                    invalid
                        ? "border-danger focus:border-danger focus:ring-danger-light"
                        : "border-neutral-300 focus:border-secondary-500 focus:ring-secondary-100",
                    className
                )}
                {...props}
            />
            <RiArrowDownSLine
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 right-3 size-5 -translate-y-1/2 text-neutral-400"
            />
        </div>
    );
}
