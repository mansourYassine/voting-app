import { cn } from "./cn";

export type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";
export type ButtonSize = "md" | "sm" | "lg";

const BASE =
    "inline-flex items-center justify-center gap-2 rounded-xl font-medium transition-colors cursor-pointer " +
    "disabled:cursor-not-allowed disabled:opacity-60";

const VARIANTS: Record<ButtonVariant, string> = {
    primary:
        "bg-primary-500 text-secondary-950 hover:bg-primary-400 active:bg-primary-600 " +
        "focus-visible:outline-secondary-900",
    secondary:
        "border border-neutral-300 bg-white text-neutral-800 hover:border-neutral-400 hover:bg-neutral-50",
    ghost: "text-neutral-700 hover:bg-neutral-100",
    danger:
        "bg-danger text-white hover:bg-danger-dark focus-visible:outline-secondary-900",
};

const SIZES: Record<ButtonSize, string> = {
    md: "h-11 px-5 text-sm",
    sm: "h-9 px-3.5 text-sm",
    lg: "h-14 px-7 text-base",
};

export function buttonClasses(
    variant: ButtonVariant = "primary",
    size: ButtonSize = "md",
    className?: string
): string {
    return cn(BASE, VARIANTS[variant], SIZES[size], className);
}
