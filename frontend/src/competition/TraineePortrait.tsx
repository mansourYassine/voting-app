import { useState } from "react";
import { assetUrl } from "../config";
import { cn } from "../lib/cn";
import { initials } from "../lib/format";

interface TraineePortraitProps {
    firstName: string;
    lastName: string;
    photoUrl?: string | null;
    alt?: string;
    className?: string;
}

/**
 * Large trainee photo with an initials fallback when the photo is missing or
 * fails to load.
 */
export default function TraineePortrait({
    firstName,
    lastName,
    photoUrl,
    alt = "",
    className,
}: TraineePortraitProps) {
    const [failedUrl, setFailedUrl] = useState<string | null>(null);
    const src = assetUrl(photoUrl);

    if (src && src !== failedUrl) {
        return (
            <img
                src={src}
                alt={alt}
                onError={() => setFailedUrl(src)}
                className={cn(
                    "shrink-0 bg-neutral-100 object-cover",
                    className
                )}
            />
        );
    }

    return (
        <span
            aria-hidden="true"
            className={cn(
                "grid shrink-0 place-items-center bg-gradient-to-br from-primary-100 to-primary-200 font-display font-semibold text-primary-900",
                className
            )}
        >
            {initials({ firstName, lastName })}
        </span>
    );
}
