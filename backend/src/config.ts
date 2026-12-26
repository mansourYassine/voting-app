const DEFAULT_CLIENT_ORIGINS = ['http://localhost:5173'];

function parseClientOrigins(value: string | undefined): string[] {
    if (!value) {
        return [...DEFAULT_CLIENT_ORIGINS];
    }

    const origins = value
        .split(',')
        .map((origin) => origin.trim().replace(/\/+$/, ''))
        .filter((origin) => origin.length > 0);

    return origins.length > 0 ? origins : [...DEFAULT_CLIENT_ORIGINS];
}

/**
 * Browser origins allowed to call the REST API and open Socket.IO connections.
 * Configure comma-separated values in CLIENT_ORIGINS for LAN devices.
 */
export const CLIENT_ORIGINS = parseClientOrigins(process.env.CLIENT_ORIGINS);
