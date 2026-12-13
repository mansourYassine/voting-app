import { cn } from "../../lib/cn";
import { initials } from "../../lib/format";

type AvatarSize = "sm" | "md" | "lg";

const SIZES: Record<AvatarSize, string> = {
    sm: "size-8 text-[11px]",
    md: "size-9 text-xs",
    lg: "size-12 text-sm",
};

interface AvatarProps {
    firstName: string;
    lastName: string;
    size?: AvatarSize;
    className?: string;
}

export default function Avatar({
    firstName,
    lastName,
    size = "md",
    className,
}: AvatarProps) {
    return (
        <span
            aria-hidden="true"
            className={cn(
                "inline-grid shrink-0 place-items-center rounded-full bg-primary-100 font-display font-semibold tracking-wide text-primary-900",
                SIZES[size],
                className
            )}
        >
            {initials({ firstName, lastName })}
        </span>
    );
}
