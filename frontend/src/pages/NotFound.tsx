import { Link } from "react-router";
import { RiArrowLeftLine } from "@remixicon/react";
import { buttonClasses } from "../lib/button-styles";

export default function NotFound() {
    return (
        <main className="grid min-h-dvh place-items-center bg-secondary-950 px-6 py-16">
            <div className="max-w-md text-center">
                <p className="font-display text-sm tracking-[0.3em] text-primary-400 uppercase">
                    Off stage
                </p>
                <h1 className="mt-4 font-display text-4xl font-semibold text-white sm:text-5xl">
                    Page not found
                </h1>
                <p className="mt-3 text-sm leading-relaxed text-secondary-300">
                    The page you were looking for has left the auditorium.
                </p>
                <Link to="/admin/trainees" className={buttonClasses("primary", "md", "mt-8")}>
                    <RiArrowLeftLine aria-hidden="true" className="size-4" />
                    Back to the workspace
                </Link>
            </div>
        </main>
    );
}
