import type { ReactNode } from "react";
import { Link } from "react-router";
import { RiArrowLeftLine } from "@remixicon/react";

interface BackLinkProps {
    to: string;
    children: ReactNode;
}

export default function BackLink({ to, children }: BackLinkProps) {
    return (
        <Link
            to={to}
            className="inline-flex items-center gap-1 text-sm font-medium text-neutral-600 transition-colors hover:text-secondary-900"
        >
            <RiArrowLeftLine aria-hidden="true" className="size-4" />
            {children}
        </Link>
    );
}
