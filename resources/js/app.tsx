import '../css/app.css';
import { createInertiaApp, router } from '@inertiajs/react';
import { Container, createRoot } from 'react-dom/client';
import { ThemeProvider } from '@/components/theme-provider';

void createInertiaApp({
    serverHead: true,
    progress: {
        color: '#F53003',
    },
    setup({ el, App, props }) {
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
