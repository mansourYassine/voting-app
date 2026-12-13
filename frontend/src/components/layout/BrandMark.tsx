import logo from "../../assets/images/logo/epsc.svg";
import { cn } from "../../lib/cn";

interface BrandMarkProps {
    compact?: boolean;
    className?: string;
}

export default function BrandMark({ compact = false, className }: BrandMarkProps) {
    return (
        <div className={cn("flex items-center gap-2.5", className)}>
            <img
                src={logo}
                alt=""
                className={compact ? "size-8" : "size-10"}
            />
            <div className="leading-tight">
                <p
                    className={cn(
                        "font-display font-semibold text-white",
                        compact ? "text-sm" : "text-base"
                    )}
                >
                    CMC
                </p>
                <p
                    className={cn(
                        "text-secondary-300",
                        compact ? "text-[11px]" : "text-xs"
                    )}
                >
                    Public Speaking Competition
                </p>
            </div>
        </div>
    );
}
