import type { ReactNode } from "react";
import { cn } from "../../lib/cn";

interface PanelProps {
    className?: string;
    children: ReactNode;
}

export default function Panel({ className, children }: PanelProps) {
    return (
        <div
            className={cn(
                "rounded-2xl border border-neutral-200 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)]",
                className
            )}
        >
            {children}
        </div>
    );
}
