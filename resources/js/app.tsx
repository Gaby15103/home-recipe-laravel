import '../css/app.css';
import { createInertiaApp, router } from '@inertiajs/react';
import { Container, createRoot } from 'react-dom/client';
import { ThemeProvider } from '@/components/theme-provider';
import { i18n } from '@lingui/core';

const SUPPORTED_LOCALES = ['en', 'fr'] as const;
type AppLocale = (typeof SUPPORTED_LOCALES)[number];

function isLocale(value: unknown): value is AppLocale {
    return value === 'en' || value === 'fr';
}

function getInitialLocale(props: Record<string, unknown>): AppLocale {
    const authUser = (
        props as { auth?: { user?: { preferences?: { language?: string } } } }
    ).auth?.user;
    if (isLocale(authUser?.preferences?.language)) {
        return authUser.preferences.language;
    }

    if (typeof document !== 'undefined') {
        const cookieMatch = document.cookie.match(/(?:^|;\s*)locale=(en|fr)(?:;|$)/);
        if (isLocale(cookieMatch?.[1])) return cookieMatch[1];
    }

    if (typeof localStorage !== 'undefined') {
        const stored = localStorage.getItem('locale');
        if (isLocale(stored)) return stored;
    }

    return 'en';
}

i18n.load({
    en: {},
    fr: {},
});

void createInertiaApp({
    serverHead: true,
    progress: {
        color: '#F53003',
    },
    setup({ el, App, props }) {
        const initialProps = props.initialPage.props as Record<string, unknown>;
        const locale = getInitialLocale(initialProps);

        if (!i18n.locale) {
            i18n.activate(locale);
        }
        createRoot(el as Container).render(
            <ThemeProvider defaultTheme="dark" storageKey="vite-ui-theme">
                <App {...props} />
            </ThemeProvider>,
        );
    },
});

if (import.meta.env.DEV && typeof document !== 'undefined') {
    document.addEventListener('laravel:restarted', (event) => {
        event.preventDefault();
        router.reload();
    });
}
