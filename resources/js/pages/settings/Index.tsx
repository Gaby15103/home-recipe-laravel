import { type ReactNode, useEffect, useState } from 'react';
import { usePage } from '@inertiajs/react';
import { i18n } from '@lingui/core';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import {
    applyPreferencesToDom,
    type AccentKey,
    type ThemeMode,
    type UserPreferences,
} from '@/lib/preferences';
import { apiJson } from '@/lib/api';
import PublicLayout from '@/layouts/PublicLayout';
import AdminLayout from '@/layouts/AdminLayout';
import type { BreadcrumbItem, NavItem } from '@/types/NavItem';

type Section = 'appearance' | 'profile' | 'password' | 'security';
export type SettingsLayoutMode = 'public' | 'admin';

interface PageProps {
    layout?: SettingsLayoutMode;
    user?: {
        username: string;
        first_name: string;
        last_name: string;
        email: string;
        two_factor_enabled?: boolean;
        preferences?: UserPreferences;
    };
    [key: string]: unknown;
}

const ACCENTS: AccentKey[] = ['forest', 'terracotta', 'slate', 'plum'];
const ACCENT_SWATCH: Record<AccentKey, string> = {
    forest: '#1d4736',
    terracotta: '#9a472a',
    slate: '#2c4c63',
    plum: '#5b3558',
};

function resolveLayoutMode(url: string, explicit?: SettingsLayoutMode): SettingsLayoutMode {
    if (explicit === 'admin' || explicit === 'public') return explicit;
    const clean = url.split('?')[0];
    return clean.startsWith('/admin') ? 'admin' : 'public';
}

function SettingsBody() {
    const { props } = usePage<PageProps>();
    const user = props.user;

    const [section, setSection] = useState<Section>('appearance');
    const [status, setStatus] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [saving, setSaving] = useState(false);

    const [prefs, setPrefs] = useState<UserPreferences>(() => ({
        theme: user?.preferences?.theme ?? 'dark',
        language: user?.preferences?.language ?? (i18n.locale || 'fr'),
        accent: user?.preferences?.accent ?? 'forest',
        follow_system: user?.preferences?.follow_system ?? false,
    }));

    const [firstName, setFirstName] = useState(user?.first_name ?? '');
    const [lastName, setLastName] = useState(user?.last_name ?? '');
    const [username, setUsername] = useState(user?.username ?? '');

    const [currentPassword, setCurrentPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');

    const [twoFactorEnabled, setTwoFactorEnabled] = useState(Boolean(user?.two_factor_enabled));
    const [totpSecret, setTotpSecret] = useState<string | null>(null);
    const [totpUri, setTotpUri] = useState<string | null>(null);
    const [totpCode, setTotpCode] = useState('');

    useEffect(() => {
        applyPreferencesToDom(prefs);
    }, [prefs]);

    async function savePreferences() {
        setSaving(true);
        setStatus(null);
        setError(null);
        try {
            await apiJson('/api/account/preferences', 'PATCH', { preferences: prefs });
            setStatus(i18n._('Preferences saved.'));
        } catch (e) {
            setError((e as Error).message);
        } finally {
            setSaving(false);
        }
    }

    async function saveProfile() {
        setSaving(true);
        setStatus(null);
        setError(null);
        try {
            await apiJson('/api/account/profile', 'PATCH', {
                first_name: firstName,
                last_name: lastName,
                username,
            });
            setStatus(i18n._('Profile updated.'));
        } catch (e) {
            setError((e as Error).message);
        } finally {
            setSaving(false);
        }
    }

    async function savePassword() {
        setSaving(true);
        setStatus(null);
        setError(null);
        try {
            await apiJson('/api/account/password', 'PUT', {
                current_password: currentPassword,
                new_password: newPassword,
                new_password_confirmation: confirmPassword,
            });
            setCurrentPassword('');
            setNewPassword('');
            setConfirmPassword('');
            setStatus(i18n._('Password updated.'));
        } catch (e) {
            setError((e as Error).message);
        } finally {
            setSaving(false);
        }
    }

    async function beginTwoFactor() {
        setSaving(true);
        setError(null);
        try {
            const res = await apiJson<{ secret: string; otpauth_uri: string }>(
                '/api/account/2fa/enable',
                'POST',
            );
            setTotpSecret(res.secret);
            setTotpUri(res.otpauth_uri);
        } catch (e) {
            setError((e as Error).message);
        } finally {
            setSaving(false);
        }
    }

    async function confirmTwoFactor() {
        setSaving(true);
        setError(null);
        try {
            await apiJson('/api/account/2fa/confirm', 'POST', { code: totpCode });
            setTwoFactorEnabled(true);
            setTotpSecret(null);
            setTotpUri(null);
            setTotpCode('');
            setStatus(i18n._('Two-factor authentication enabled.'));
        } catch (e) {
            setError((e as Error).message);
        } finally {
            setSaving(false);
        }
    }

    async function disableTwoFactor() {
        setSaving(true);
        setError(null);
        try {
            await apiJson('/api/account/2fa', 'DELETE', { password: currentPassword });
            setTwoFactorEnabled(false);
            setStatus(i18n._('Two-factor authentication disabled.'));
        } catch (e) {
            setError((e as Error).message);
        } finally {
            setSaving(false);
        }
    }

    const themeOptions: { value: ThemeMode; label: string }[] = [
        { value: 'light', label: i18n._('Light') },
        { value: 'dark', label: i18n._('Dark') },
        { value: 'dark-classic', label: i18n._('Classic dark') },
        { value: 'high-contrast', label: i18n._('High contrast') },
    ];

    return (
        <div className="mx-auto max-w-6xl space-y-6 px-4 py-6">
            <h1 className="font-serif text-3xl font-semibold">{i18n._('Settings')}</h1>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-[15rem_minmax(0,1fr)]">
                <nav className="h-fit flex flex-col gap-1 rounded-2xl border border-border bg-card p-2">
                    {(
                        [
                            ['appearance', i18n._('Appearance')],
                            ['profile', i18n._('Profile')],
                            ['password', i18n._('Password')],
                            ['security', i18n._('Two-factor authentication')],
                        ] as [Section, string][]
                    ).map(([key, label]) => (
                        <button
                            key={key}
                            type="button"
                            onClick={() => {
                                setSection(key);
                                setStatus(null);
                                setError(null);
                            }}
                            className={`rounded-xl px-3 py-2 text-left text-sm font-medium ${
                                section === key
                                    ? 'bg-[var(--accent-soft)] text-[var(--accent)]'
                                    : 'text-[var(--text-muted)] hover:bg-[var(--surface-muted)]'
                            }`}
                        >
                            {label}
                        </button>
                    ))}
                </nav>

                <div className="space-y-4">
                    {status && (
                        <div className="rounded-xl border border-[var(--accent)]/40 bg-[var(--accent-soft)] px-4 py-2.5 text-sm text-[var(--accent)]">
                            {status}
                        </div>
                    )}
                    {error && (
                        <div className="rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-2.5 text-sm text-red-600 dark:text-red-400">
                            {error}
                        </div>
                    )}

                    {section === 'appearance' && (
                        <Card>
                            <CardHeader>
                                <CardTitle>{i18n._('Appearance')}</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-6">
                                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                                    {themeOptions.map((opt) => {
                                        const active = prefs.theme === opt.value;
                                        return (
                                            <button
                                                key={opt.value}
                                                type="button"
                                                onClick={() =>
                                                    setPrefs((p) => ({ ...p, theme: opt.value }))
                                                }
                                                className={`rounded-2xl border p-4 text-left ${
                                                    active
                                                        ? 'border-2 border-[var(--accent)]'
                                                        : 'border-[var(--border)]'
                                                }`}
                                            >
                                                <div className="text-sm font-semibold">{opt.label}</div>
                                                <div className="mt-1 text-xs text-[var(--text-muted)]">
                                                    {active ? i18n._('Selected') : i18n._('Choose')}
                                                </div>
                                            </button>
                                        );
                                    })}
                                </div>

                                <div className="space-y-2">
                                    <Label>{i18n._('Accent color')}</Label>
                                    <div className="flex flex-wrap gap-2">
                                        {ACCENTS.map((accent) => (
                                            <Button
                                                key={accent}
                                                type="button"
                                                variant={prefs.accent === accent ? 'default' : 'outline'}
                                                disabled={prefs.theme === 'high-contrast'}
                                                onClick={() => setPrefs((p) => ({ ...p, accent }))}
                                                className="gap-2 capitalize"
                                            >
                                                <span
                                                    className="h-2.5 w-2.5 rounded-full border border-black/15"
                                                    style={{ backgroundColor: ACCENT_SWATCH[accent] }}
                                                />
                                                {accent}
                                            </Button>
                                        ))}
                                    </div>
                                </div>

                                <div className="flex items-center justify-between rounded-xl border p-4">
                                    <div>
                                        <Label className="font-semibold">
                                            {i18n._('System preference')}
                                        </Label>
                                        <p className="text-xs text-[var(--text-muted)]">
                                            {i18n._('Follow OS light/dark setting when not high-contrast.')}
                                        </p>
                                    </div>
                                    <Switch
                                        checked={Boolean(prefs.follow_system)}
                                        onCheckedChange={(checked) =>
                                            setPrefs((p) => ({ ...p, follow_system: checked }))
                                        }
                                    />
                                </div>

                                <div className="flex justify-end">
                                    <Button type="button" disabled={saving} onClick={savePreferences}>
                                        {i18n._('Save')}
                                    </Button>
                                </div>
                            </CardContent>
                        </Card>
                    )}

                    {section === 'profile' && (
                        <Card>
                            <CardHeader>
                                <CardTitle>{i18n._('Profile')}</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                    <div className="space-y-1.5">
                                        <Label>{i18n._('First name')}</Label>
                                        <Input
                                            value={firstName}
                                            onChange={(e) => setFirstName(e.target.value)}
                                        />
                                    </div>
                                    <div className="space-y-1.5">
                                        <Label>{i18n._('Last name')}</Label>
                                        <Input
                                            value={lastName}
                                            onChange={(e) => setLastName(e.target.value)}
                                        />
                                    </div>
                                </div>
                                <div className="space-y-1.5">
                                    <Label>{i18n._('Username')}</Label>
                                    <Input
                                        value={username}
                                        onChange={(e) => setUsername(e.target.value)}
                                    />
                                </div>
                                <div className="flex justify-end">
                                    <Button type="button" disabled={saving} onClick={saveProfile}>
                                        {i18n._('Save')}
                                    </Button>
                                </div>
                            </CardContent>
                        </Card>
                    )}

                    {section === 'password' && (
                        <Card>
                            <CardHeader>
                                <CardTitle>{i18n._('Change password')}</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="space-y-1.5">
                                    <Label>{i18n._('Current password')}</Label>
                                    <Input
                                        type="password"
                                        value={currentPassword}
                                        onChange={(e) => setCurrentPassword(e.target.value)}
                                    />
                                </div>
                                <div className="space-y-1.5">
                                    <Label>{i18n._('New password')}</Label>
                                    <Input
                                        type="password"
                                        value={newPassword}
                                        onChange={(e) => setNewPassword(e.target.value)}
                                    />
                                </div>
                                <div className="space-y-1.5">
                                    <Label>{i18n._('Confirm new password')}</Label>
                                    <Input
                                        type="password"
                                        value={confirmPassword}
                                        onChange={(e) => setConfirmPassword(e.target.value)}
                                    />
                                </div>
                                <div className="flex justify-end">
                                    <Button type="button" disabled={saving} onClick={savePassword}>
                                        {i18n._('Update password')}
                                    </Button>
                                </div>
                            </CardContent>
                        </Card>
                    )}

                    {section === 'security' && (
                        <Card>
                            <CardHeader>
                                <CardTitle>{i18n._('Two-factor authentication')}</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <p className="text-sm text-[var(--text-muted)]">
                                    {twoFactorEnabled
                                        ? i18n._('2FA is currently enabled on your account.')
                                        : i18n._('2FA is currently disabled.')}
                                </p>

                                {!twoFactorEnabled && !totpSecret && (
                                    <Button type="button" disabled={saving} onClick={beginTwoFactor}>
                                        {i18n._('Enable 2FA')}
                                    </Button>
                                )}

                                {totpSecret && (
                                    <div className="space-y-3 rounded-xl border p-4">
                                        <p className="font-mono text-xs break-all">{totpUri}</p>
                                        <Input
                                            value={totpCode}
                                            onChange={(e) => setTotpCode(e.target.value)}
                                            placeholder={i18n._('6-digit code')}
                                        />
                                        <Button
                                            type="button"
                                            disabled={saving}
                                            onClick={confirmTwoFactor}
                                        >
                                            {i18n._('Verify & activate')}
                                        </Button>
                                    </div>
                                )}

                                {twoFactorEnabled && (
                                    <div className="space-y-3">
                                        <Input
                                            type="password"
                                            value={currentPassword}
                                            onChange={(e) => setCurrentPassword(e.target.value)}
                                            placeholder={i18n._('Confirm password to disable')}
                                        />
                                        <Button
                                            type="button"
                                            variant="destructive"
                                            disabled={saving}
                                            onClick={disableTwoFactor}
                                        >
                                            {i18n._('Disable 2FA')}
                                        </Button>
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    )}
                </div>
            </div>
        </div>
    );
}

export default function SettingsPage() {
    const { url, props } = usePage<PageProps>();
    const mode = resolveLayoutMode(url, props.layout);

    if (mode === 'admin') {
        const breadcrumbs: BreadcrumbItem[] = [
            { title: i18n._('Admin'), href: '/admin' },
            { title: i18n._('Settings') },
        ];
        return (
            <AdminLayout breadcrumbs={breadcrumbs}>
                <SettingsBody />
            </AdminLayout>
        );
    }

    return (
        <PublicLayout>
            <div className="min-h-[calc(100dvh-18rem)] py-2">
                <SettingsBody />
            </div>
        </PublicLayout>
    );
}

// Optional default when used with static layout assignment
SettingsPage.layout = (page: ReactNode) => page;