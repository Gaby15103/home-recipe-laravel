import {i18n} from "@lingui/core";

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
export async function apiJson<T>(url: string, method: string, body?: unknown): Promise<T> {
    const token =
        document.querySelector<HTMLMetaElement>('meta[name="csrf-token"]')?.content ?? '';
    const res = await fetch(url, {
        method,
        credentials: 'same-origin',
        headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
            ...(token ? { 'X-CSRF-TOKEN': token } : {}),
        },
        body: body !== undefined ? JSON.stringify(body) : undefined,
    });
    const data = (await res.json().catch(() => ({}))) as T & { message?: string };
    if (!res.ok) {
        throw new Error(data.message || i18n._('Request failed.'));
    }
    return data;
}