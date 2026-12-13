import type { ReactNode } from "react";

interface EmptyStateProps {
    icon: ReactNode;
    title: string;
    description: string;
    action?: ReactNode;
}

export default function EmptyState({
    icon,
    title,
    description,
    action,
}: EmptyStateProps) {
    return (
        <div className="flex flex-col items-center px-6 py-16 text-center">
            <div className="grid size-14 place-items-center rounded-full bg-primary-100 text-primary-800">
                {icon}
            </div>
            <h2 className="mt-5 font-display text-xl font-semibold text-secondary-900">
                {title}
            </h2>
            <p className="mt-2 max-w-sm text-sm leading-relaxed text-neutral-600">
                {description}
            </p>
            {action ? <div className="mt-6">{action}</div> : null}
        </div>
    );
}
