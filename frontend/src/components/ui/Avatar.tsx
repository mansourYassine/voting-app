import { useState } from "react";
import { assetUrl } from "../../config";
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
    photoUrl?: string | null;
    size?: AvatarSize;
    className?: string;
    alt?: string;
}

export default function Avatar({
    firstName,
    lastName,
    photoUrl,
    size = "md",
    className,
    alt = "",
}: AvatarProps) {
    const [failedUrl, setFailedUrl] = useState<string | null>(null);
    const src = assetUrl(photoUrl);

    if (src && src !== failedUrl) {
        return (
            <img
                src={src}
                alt={alt}
                onError={() => setFailedUrl(src)}
                className={cn(
                    "inline-block shrink-0 rounded-full bg-neutral-100 object-cover",
                    SIZES[size],
                    className
                )}
            />
        );
    }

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
