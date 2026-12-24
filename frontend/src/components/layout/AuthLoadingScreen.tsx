import Spinner from "../ui/Spinner";

export default function AuthLoadingScreen() {
    return (
        <main className="grid min-h-dvh place-items-center bg-secondary-950">
            <div
                role="status"
                className="flex items-center gap-3 text-sm text-secondary-200"
            >
                <Spinner className="size-5 text-primary-400" />
                Checking your session…
            </div>
        </main>
    );
}
