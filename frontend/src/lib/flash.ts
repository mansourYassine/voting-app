/** Reads the fleeting success message a form page passes through router state. */
export function readFlash(state: unknown): string | null {
    if (
        typeof state === "object" &&
        state !== null &&
        "flash" in state &&
        typeof state.flash === "string"
    ) {
        return state.flash;
    }

    return null;
}
