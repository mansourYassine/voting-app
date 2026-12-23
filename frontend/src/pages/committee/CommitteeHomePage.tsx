import { useState } from "react";
import { useNavigate } from "react-router";
import { RiLogoutBoxRLine } from "@remixicon/react";
import { useAuth } from "../../auth/useAuth";
import { fullName } from "../../lib/format";
import Avatar from "../../components/ui/Avatar";
import Badge from "../../components/ui/Badge";
import Button from "../../components/ui/Button";
import BrandMark from "../../components/layout/BrandMark";

export default function CommitteeHomePage() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [isLoggingOut, setIsLoggingOut] = useState(false);

    if (!user) {
        return null;
    }

    async function handleLogout() {
        setIsLoggingOut(true);
        await logout();
        navigate("/login", { replace: true });
    }

    return (
        <div className="min-h-dvh bg-neutral-100">
            <header className="bg-secondary-950 px-4 py-4 sm:px-8">
                <div className="mx-auto flex max-w-5xl items-center justify-between gap-4">
                    <BrandMark compact />

                    <div className="flex items-center gap-3">
                        <div className="hidden text-right sm:block">
                            <p className="text-sm font-medium text-white">
                                {fullName(user)}
                            </p>
                            <p className="text-xs text-secondary-300">
                                Committee member
                            </p>
                        </div>
                        <Avatar
                            firstName={user.firstName}
                            lastName={user.lastName}
                            size="sm"
                        />
                        <Button
                            variant="ghost"
                            size="sm"
                            className="text-secondary-200 hover:bg-white/10 hover:text-white"
                            onClick={() => {
                                void handleLogout();
                            }}
                            disabled={isLoggingOut}
                        >
                            <RiLogoutBoxRLine
                                aria-hidden="true"
                                className="size-4"
                            />
                            <span className="hidden sm:inline">
                                {isLoggingOut ? "Signing out…" : "Sign out"}
                            </span>
                            <span className="sr-only sm:hidden">
                                {isLoggingOut ? "Signing out…" : "Sign out"}
                            </span>
                        </Button>
                    </div>
                </div>
            </header>

            <main className="mx-auto flex max-w-3xl flex-col items-center px-4 py-16 text-center sm:px-6 sm:py-24">
                <Avatar
                    firstName={user.firstName}
                    lastName={user.lastName}
                    size="lg"
                />
                <Badge tone="navy" className="mt-4">
                    Committee member
                </Badge>
                <h1 className="mt-3 font-display text-3xl font-semibold tracking-tight text-secondary-900 sm:text-4xl">
                    Welcome, {user.firstName}
                </h1>
                <p className="mt-3 max-w-md text-sm leading-relaxed text-neutral-600">
                    You’re signed in as @{user.username}. The live voting pages are
                    coming next — this is your home base for now.
                </p>
            </main>
        </div>
    );
}
