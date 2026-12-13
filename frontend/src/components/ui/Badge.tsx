import type { ReactNode } from "react";
import { cn } from "../../lib/cn";

type BadgeTone = "gold" | "navy" | "neutral" | "success" | "danger";

const TONES: Record<BadgeTone, string> = {
    gold: "bg-primary-100 text-primary-900",
    navy: "bg-secondary-100 text-secondary-800",
    neutral: "bg-neutral-100 text-neutral-600",
    success: "bg-success-light text-success-dark",
    danger: "bg-danger-light text-danger-dark",
};

interface BadgeProps {
    tone?: BadgeTone;
    className?: string;
    children: ReactNode;
}

export default function Badge({ tone = "neutral", className, children }: BadgeProps) {
    return (
        <span
            className={cn(
                "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium whitespace-nowrap",
                TONES[tone],
                className
            )}
        >
            {children}
        </span>
    );
}
