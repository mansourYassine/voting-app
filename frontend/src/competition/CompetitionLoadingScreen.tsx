import Button from "../components/ui/Button";
import Spinner from "../components/ui/Spinner";
import { type CompetitionConnectionStatus } from "./CompetitionContext";

interface CompetitionLoadingScreenProps {
    status: CompetitionConnectionStatus;
    error: string | null;
    onRetry?: () => void;
    message?: string;
}

export default function CompetitionLoadingScreen({
    status,
    error,
    onRetry,
    message = "Loading the competition…",
}: CompetitionLoadingScreenProps) {
    const showError = error !== null && status !== "loading";

    return (
        <main className="grid min-h-dvh place-items-center bg-secondary-950 px-4">
            <div
                role="status"
                className="flex max-w-sm flex-col items-center text-center"
            >
                {showError ? (
                    <>
                        <p className="font-display text-xl font-semibold text-white">
                            The competition isn’t available
                        </p>
                        <p className="mt-2 text-sm leading-relaxed text-secondary-300">
                            {error}
                        </p>
                        {onRetry ? (
                            <Button
                                variant="secondary"
                                size="sm"
                                className="mt-5"
                                onClick={onRetry}
                            >
                                Try again
                            </Button>
                        ) : null}
                    </>
                ) : (
                    <div className="flex items-center gap-3 text-sm text-secondary-200">
                        <Spinner className="size-5 text-primary-400" />
                        {status === "reconnecting"
                            ? "Reconnecting to live updates…"
                            : message}
                    </div>
                )}
            </div>
        </main>
    );
}
