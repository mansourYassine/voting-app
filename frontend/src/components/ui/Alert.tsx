import type { ReactNode } from "react";
import {
    RiAlertLine,
    RiCheckboxCircleLine,
    RiErrorWarningLine,
    RiInformationLine,
    type RemixiconComponentType,
} from "@remixicon/react";
import { cn } from "../../lib/cn";

type AlertTone = "error" | "success" | "info" | "warning";

const TONES: Record<AlertTone, { icon: RemixiconComponentType; classes: string }> = {
    error: {
        icon: RiErrorWarningLine,
        classes: "border-danger/30 bg-danger-light text-danger-dark",
    },
    success: {
        icon: RiCheckboxCircleLine,
        classes: "border-success/30 bg-success-light text-success-dark",
    },
    info: {
        icon: RiInformationLine,
        classes: "border-info/30 bg-info-light text-info-dark",
    },
    warning: {
        icon: RiAlertLine,
        classes: "border-warning/30 bg-warning-light text-warning-dark",
    },
};

interface AlertProps {
    tone?: AlertTone;
    title?: string;
    className?: string;
    children?: ReactNode;
}

export default function Alert({
    tone = "info",
    title,
    className,
    children,
}: AlertProps) {
    const { icon: Icon, classes } = TONES[tone];

    return (
        <div
            role={tone === "error" ? "alert" : "status"}
            className={cn(
                "flex items-start gap-2.5 rounded-xl border px-3.5 py-3 text-sm",
                classes,
                className
            )}
        >
            <Icon aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
            <div className="min-w-0">
                {title ? <p className="font-medium">{title}</p> : null}
                {children ? (
                    <div className={cn(title ? "mt-0.5" : undefined)}>{children}</div>
                ) : null}
            </div>
        </div>
    );
}
