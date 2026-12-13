import type {
    ReactNode,
    TdHTMLAttributes,
    ThHTMLAttributes,
} from "react";
import { cn } from "../../lib/cn";

interface TableProps {
    label: string;
    children: ReactNode;
}

export function Table({ label, children }: TableProps) {
    return (
        <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm" aria-label={label}>
                {children}
            </table>
        </div>
    );
}

export function THead({ children }: { children: ReactNode }) {
    return <thead className="bg-neutral-50">{children}</thead>;
}

export function TBody({ children }: { children: ReactNode }) {
    return <tbody>{children}</tbody>;
}

export function Tr({ children }: { children: ReactNode }) {
    return (
        <tr className="border-b border-neutral-100 last:border-0 hover:bg-neutral-50/60">
            {children}
        </tr>
    );
}

export function Th({
    className,
    children,
    ...props
}: ThHTMLAttributes<HTMLTableCellElement>) {
    return (
        <th
            scope="col"
            className={cn(
                "border-b border-neutral-200 px-5 py-3 text-xs font-semibold text-neutral-500",
                className
            )}
            {...props}
        >
            {children}
        </th>
    );
}

export function Td({
    className,
    children,
    ...props
}: TdHTMLAttributes<HTMLTableCellElement>) {
    return (
        <td className={cn("px-5 py-3.5 align-middle", className)} {...props}>
            {children}
        </td>
    );
}
