import { Link } from "react-router";
import { RiArrowLeftLine } from "@remixicon/react";
import { useAuth } from "../auth/useAuth";
import { roleHomePath } from "../auth/roles";
import { buttonClasses } from "../lib/button-styles";

export default function Forbidden() {
    const { user } = useAuth();
    const homePath = user ? roleHomePath(user.role) : "/login";
    const backLabel = user
        ? user.role === "ADMIN"
            ? "Back to the workspace"
            : "Back to your home"
        : "Go to sign in";

    return (
        <main className="grid min-h-dvh place-items-center bg-secondary-950 px-6 py-16">
            <div className="max-w-md text-center">
                <p className="font-display text-sm tracking-[0.3em] text-primary-400 uppercase">
                    Restricted area
                </p>
                <h1 className="mt-4 font-display text-4xl font-semibold text-white sm:text-5xl">
                    Access denied
                </h1>
                <p className="mt-3 text-sm leading-relaxed text-secondary-300">
                    Your account doesn’t have permission to view this part of the
                    competition.
                </p>
                <Link
                    to={homePath}
                    className={buttonClasses("primary", "md", "mt-8")}
                >
                    <RiArrowLeftLine aria-hidden="true" className="size-4" />
                    {backLabel}
                </Link>
            </div>
        </main>
    );
}
