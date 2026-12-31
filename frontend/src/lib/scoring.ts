/** Rounds a raw score half-up to a whole number for display. */
export function roundHalfUp(value: number): number {
    return Math.floor(value + 0.5);
}

/**
 * Display average out of 20 from criterion points, rounded half-up.
 * Returns null when there are no points to average.
 */
export function roundedAverage(points: number[]): number | null {
    if (points.length === 0) {
        return null;
    }

    const raw = points.reduce((sum, value) => sum + value, 0) / points.length;

    return roundHalfUp(raw);
}
