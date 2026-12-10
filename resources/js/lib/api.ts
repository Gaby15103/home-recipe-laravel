export interface SystemHealth {
    status: string;
    version: string;
}

export async function getHealth(): Promise<SystemHealth> {
    const [upRes, versionRes] = await Promise.all([
        fetch('/up', { headers: { Accept: 'application/json, text/plain' } }),
        fetch('/api/version', { headers: { Accept: 'application/json' } }),
    ]);

    if (!upRes.ok) {
        throw new Error(`Health check failed with status ${upRes.status}`);
    }

    let version = '1.0.0';
    if (versionRes.ok) {
        const payload = await versionRes.json();
        if (typeof payload?.version === 'string') {
            version = payload.version;
        }
    }

    return {
        status: 'healthy',
        version,
    };
}
