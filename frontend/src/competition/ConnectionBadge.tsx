import { cn } from "../lib/cn";
import { type CompetitionConnectionStatus } from "./CompetitionContext";

interface ConnectionBadgeProps {
    status: CompetitionConnectionStatus;
    className?: string;
}

export default function ConnectionBadge({
    status,
    className,
}: ConnectionBadgeProps) {
    const label =
        status === "connected"
            ? "Live"
            : status === "reconnecting"
              ? "Reconnecting"
              : status === "loading"
                ? "Connecting"
                : "Offline";

    const dot =
        status === "connected"
            ? "bg-success"
            : status === "reconnecting" || status === "loading"
              ? "bg-primary-400"
              : "bg-neutral-400";

    return (
        <span
            className={cn(
                "inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.06] px-2.5 py-1 text-xs font-medium text-secondary-100",
                className
            )}
        >
            <span
                aria-hidden="true"
                className={cn("size-1.5 rounded-full", dot)}
            />
            {label}
        </span>
    );
}
