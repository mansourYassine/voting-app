import { RiCheckLine } from "@remixicon/react";
import { cn } from "../../lib/cn";

interface CheckboxFieldProps {
    id: string;
    label: string;
    description?: string;
    checked: boolean;
    onChange: (checked: boolean) => void;
    className?: string;
}

export default function CheckboxField({
    id,
    label,
    description,
    checked,
    onChange,
    className,
}: CheckboxFieldProps) {
    return (
        <label
            htmlFor={id}
            className={cn(
                "flex cursor-pointer items-start gap-3 rounded-xl border border-neutral-200 bg-neutral-50/60 px-4 py-3 transition-colors",
                "hover:border-neutral-300 has-[:checked]:border-primary-300 has-[:checked]:bg-primary-50/60",
                className
            )}
        >
            <input
                id={id}
                type="checkbox"
                checked={checked}
                onChange={(event) => onChange(event.target.checked)}
                className="peer sr-only"
            />
            <span
                aria-hidden="true"
                className={cn(
                    "mt-0.5 grid size-5 shrink-0 place-items-center rounded-md border border-neutral-300 bg-white",
                    "text-transparent transition-colors",
                    "peer-checked:border-primary-500 peer-checked:bg-primary-500 peer-checked:text-secondary-950",
                    "peer-focus-visible:ring-4 peer-focus-visible:ring-primary-100"
                )}
            >
                <RiCheckLine className="size-3.5" />
            </span>
            <span className="min-w-0">
                <span className="block text-sm font-medium text-neutral-800">
                    {label}
                </span>
                {description ? (
                    <span className="mt-0.5 block text-xs text-neutral-500">
                        {description}
                    </span>
                ) : null}
            </span>
        </label>
    );
}
