/** Joins truthy class names. Keeps components readable without adding clsx. */
export function cn(...classes: Array<string | false | null | undefined>): string {
    return classes.filter(Boolean).join(" ");
}
