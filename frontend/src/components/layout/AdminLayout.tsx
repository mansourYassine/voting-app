import { NavLink, Outlet } from "react-router";
import {
    RiDashboardLine,
    RiTeamLine,
    RiTrophyLine,
    RiUserLine,
    type RemixiconComponentType,
} from "@remixicon/react";
import { cn } from "../../lib/cn";
import BrandMark from "./BrandMark";

interface NavItem {
    label: string;
    icon: RemixiconComponentType;
    to?: string;
    end?: boolean;
}

const NAV_ITEMS: NavItem[] = [
    { label: "Overview", icon: RiDashboardLine },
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
                    <p className="mt-auto border-t border-white/10 px-5 py-4 text-xs text-secondary-300">
                        Admin workspace
                    </p>
                </aside>

                <div className="flex min-h-dvh flex-col">
                    <header className="bg-secondary-950 px-4 py-3 lg:hidden">
                        <BrandMark compact />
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
