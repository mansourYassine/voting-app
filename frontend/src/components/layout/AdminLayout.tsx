import { useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router";
import {
    RiDashboardLine,
    RiLogoutBoxRLine,
    RiTeamLine,
    RiTrophyLine,
    RiUserLine,
    type RemixiconComponentType,
} from "@remixicon/react";
import { useAuth } from "../../auth/useAuth";
import { cn } from "../../lib/cn";
import { fullName } from "../../lib/format";
import Avatar from "../ui/Avatar";
import Badge from "../ui/Badge";
import Button from "../ui/Button";
import BrandMark from "./BrandMark";

interface NavItem {
    label: string;
    icon: RemixiconComponentType;
    to?: string;
    end?: boolean;
}

const NAV_ITEMS: NavItem[] = [
    { label: "Overview", icon: RiDashboardLine, to: "/admin", end: true },
    { label: "Trainees", icon: RiUserLine, to: "/admin/trainees" },
    { label: "Judges", icon: RiTeamLine, to: "/admin/judges" },
    { label: "Final ranking", icon: RiTrophyLine },
];

function NavList({ compact = false }: { compact?: boolean }) {
    return (
        <>
            {NAV_ITEMS.map(({ label, icon: Icon, to, end }) => {
                if (!to) {
                    return (
                        <span
                            key={label}
                            aria-disabled="true"
                            className={cn(
                                "flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-secondary-400",
                                compact && "shrink-0 whitespace-nowrap"
                            )}
                        >
                            <Icon aria-hidden="true" className="size-4 shrink-0" />
                            {label}
                            <span className="ml-auto rounded-full bg-white/10 px-2 py-0.5 text-[11px] text-secondary-300">
                                Soon
                            </span>
                        </span>
                    );
                }

                return (
                    <NavLink
                        key={label}
                        to={to}
                        end={end}
                        className={({ isActive }) =>
                            cn(
                                "flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium transition-colors",
                                isActive
                                    ? "bg-primary-500 text-secondary-950"
                                    : "text-secondary-200 hover:bg-white/5 hover:text-white",
                                compact && "shrink-0 whitespace-nowrap"
                            )
                        }
                    >
                        <Icon aria-hidden="true" className="size-4 shrink-0" />
                        {label}
                    </NavLink>
                );
            })}
        </>
    );
}

export default function AdminLayout() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [isLoggingOut, setIsLoggingOut] = useState(false);

    async function handleLogout() {
        setIsLoggingOut(true);
        await logout();
        navigate("/login", { replace: true });
    }

    return (
        <div className="min-h-dvh bg-neutral-100">
            <div className="lg:grid lg:min-h-dvh lg:grid-cols-[16rem_minmax(0,1fr)]">
                <aside className="hidden bg-secondary-950 lg:flex lg:flex-col">
                    <div className="px-5 py-6">
                        <BrandMark />
                    </div>
                    <nav
                        aria-label="Admin sections"
                        className="flex flex-col gap-1 px-3"
                    >
                        <NavList />
                    </nav>

                    {user ? (
                        <div className="mt-auto border-t border-white/10 px-4 py-4">
                            <div className="flex items-center gap-3">
                                <Avatar
                                    firstName={user.firstName}
                                    lastName={user.lastName}
                                    size="sm"
                                />
                                <div className="min-w-0 flex-1">
                                    <p className="truncate text-sm font-medium text-white">
                                        {fullName(user)}
                                    </p>
                                    <p className="truncate text-xs text-secondary-300">
                                        @{user.username}
                                    </p>
                                </div>
                            </div>
                            <div className="mt-3 flex items-center justify-between gap-2">
                                <Badge tone="gold">Admin</Badge>
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    className="px-2.5 text-secondary-200 hover:bg-white/10 hover:text-white"
                                    onClick={() => {
                                        void handleLogout();
                                    }}
                                    disabled={isLoggingOut}
                                >
                                    <RiLogoutBoxRLine
                                        aria-hidden="true"
                                        className="size-4"
                                    />
                                    {isLoggingOut ? "Signing out…" : "Sign out"}
                                </Button>
                            </div>
                        </div>
                    ) : null}
                </aside>

                <div className="flex min-h-dvh flex-col">
                    <header className="bg-secondary-950 px-4 py-3 lg:hidden">
                        <div className="flex items-center justify-between gap-3">
                            <BrandMark compact />

                            {user ? (
                                <div className="flex items-center gap-2">
                                    <div className="hidden text-right min-[420px]:block">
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
                                </div>
                            ) : null}
                        </div>
                        <nav
                            aria-label="Admin sections"
                            className="mt-3 flex gap-2 overflow-x-auto pb-1"
                        >
                            <NavList compact />
                        </nav>
                    </header>

                    <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 lg:px-10 lg:py-10">
                        <Outlet />
                    </main>
                </div>
            </div>
        </div>
    );
}
