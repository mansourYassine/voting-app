import type { ReactNode } from "react";

interface PageHeaderProps {
    title: string;
    description?: string;
    actions?: ReactNode;
}

export default function PageHeader({
    title,
    description,
    actions,
}: PageHeaderProps) {
    return (
        <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="min-w-0">
                <h1 className="font-display text-3xl font-semibold tracking-tight text-secondary-900 sm:text-4xl">
                    {title}
                </h1>
                {description ? (
                    <p className="mt-2 max-w-prose text-sm leading-relaxed text-neutral-600">
                        {description}
                    </p>
                ) : null}
            </div>
            {actions ? <div className="flex shrink-0 gap-2">{actions}</div> : null}
        </div>
    );
}
