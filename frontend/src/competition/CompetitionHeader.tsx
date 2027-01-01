import { useState } from "react";
import { Link, useNavigate } from "react-router";
import {
    RiArrowLeftLine,
    RiLogoutBoxRLine,
    RiStopCircleLine,
} from "@remixicon/react";
import { ApiError } from "../api";
import { useAuth } from "../auth/useAuth";
import { buttonClasses } from "../lib/button-styles";
import { fullName } from "../lib/format";
import BrandMark from "../components/layout/BrandMark";
import Alert from "../components/ui/Alert";
import Avatar from "../components/ui/Avatar";
import Button from "../components/ui/Button";
import Dialog from "../components/ui/Dialog";
import ConnectionBadge from "./ConnectionBadge";
import { useCompetition } from "./useCompetition";

interface CompetitionHeaderProps {
    backTo?: { to: string; label: string };
}

/**
 * Standalone header shared by the live competition pages: connection status,
 * admin identity, sign out, and the confirmed Stop competition action.
 */
export default function CompetitionHeader({ backTo }: CompetitionHeaderProps) {
    const navigate = useNavigate();
    const { user, logout } = useAuth();
    const { status, stop } = useCompetition();
    const [stopDialogOpen, setStopDialogOpen] = useState(false);
    const [stopError, setStopError] = useState<string | null>(null);
    const [isStopping, setIsStopping] = useState(false);
    const [isLoggingOut, setIsLoggingOut] = useState(false);

    async function handleStop() {
        if (isStopping) {
            return;
        }

        setStopError(null);
        setIsStopping(true);

        try {
            await stop();
            navigate("/admin", { replace: true });
        } catch (stopFailure: unknown) {
            setStopError(
                stopFailure instanceof ApiError
                    ? stopFailure.message
                    : "Could not stop the competition."
            );
            setIsStopping(false);
        }
    }

    async function handleLogout() {
        if (isLoggingOut) {
            return;
        }

        setIsLoggingOut(true);
        await logout();
        navigate("/login", { replace: true });
    }

    function closeStopDialog() {
        if (isStopping) {
            return;
        }

        setStopDialogOpen(false);
        setStopError(null);
    }

    return (
        <>
            <header className="bg-secondary-950">
                <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
                    <div className="flex items-center gap-3">
                        <BrandMark compact />
                        <ConnectionBadge status={status} />
                    </div>

                    <div className="flex min-w-0 flex-wrap items-center justify-end gap-2">
                        {backTo ? (
                            <Link
                                to={backTo.to}
                                className={buttonClasses(
                                    "ghost",
                                    "sm",
                                    "px-2.5 text-secondary-200 hover:bg-white/10 hover:text-white"
                                )}
                            >
                                <RiArrowLeftLine
                                    aria-hidden="true"
                                    className="size-4"
                                />
                                {backTo.label}
                            </Link>
                        ) : null}

                        {user ? (
                            <div className="hidden items-center gap-2 md:flex">
                                <div className="text-right">
                                    <p className="max-w-36 truncate text-xs font-medium text-white">
                                        {fullName(user)}
                                    </p>
                                    <p className="text-[11px] text-secondary-300">
                                        Admin
                                    </p>
                                </div>
                                <Avatar
                                    firstName={user.firstName}
                                    lastName={user.lastName}
                                    size="sm"
                                />
                            </div>
                        ) : null}

                        <Button
                            variant="ghost"
                            size="sm"
                            className="px-2.5 text-secondary-200 hover:bg-white/10 hover:text-white"
                            aria-label="Sign out"
                            title="Sign out"
                            onClick={() => {
                                void handleLogout();
                            }}
                            disabled={isLoggingOut}
                        >
                            <RiLogoutBoxRLine
                                aria-hidden="true"
                                className="size-4"
                            />
                        </Button>

                        <Button
                            variant="danger"
                            size="sm"
                            className="whitespace-nowrap"
                            onClick={() => {
                                setStopError(null);
                                setStopDialogOpen(true);
                            }}
                        >
                            <RiStopCircleLine
                                aria-hidden="true"
                                className="size-4"
                            />
                            Stop competition
                        </Button>
                    </div>
                </div>
            </header>

            <Dialog
                open={stopDialogOpen}
                title="Stop the competition?"
                description="Stopping ends the live session for every judge and the display screen. Recorded votes are kept, but this competition cannot be resumed."
                onClose={closeStopDialog}
            >
                <div className="mt-5 space-y-4">
                    {stopError ? (
                        <Alert tone="error" title="Couldn’t stop the competition">
                            {stopError}
                        </Alert>
                    ) : null}

                    <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                        <Button
                            variant="secondary"
                            onClick={closeStopDialog}
                            disabled={isStopping}
                        >
                            Cancel
                        </Button>
                        <Button
                            variant="danger"
                            onClick={() => {
                                void handleStop();
                            }}
                            disabled={isStopping}
                        >
                            {isStopping ? "Stopping…" : "Stop competition"}
                        </Button>
                    </div>
                </div>
            </Dialog>
        </>
    );
}
