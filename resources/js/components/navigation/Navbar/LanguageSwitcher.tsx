import {useState} from 'react';
import {router, usePage} from '@inertiajs/react';
import {i18n} from '@lingui/core';
import {Button} from '@/components/ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {cn} from '@/../lib/utils';

const AVAILABLE_LOCALES = ['en', 'fr'] as const;
export type AppLocale = (typeof AVAILABLE_LOCALES)[number];

interface AuthUser {
    id: string;
    preferences?: {
        language?: string;
    };
}

interface PageProps {
    auth?: {
        user?: AuthUser | null;
    };

    [key: string]: unknown;
}

export function applyLocale(nextLocale: AppLocale) {
    i18n.activate(nextLocale);
    localStorage.setItem('locale', nextLocale);
    document.documentElement.lang = nextLocale;
}

export function LanguageSwitcher() {
    const {props} = usePage<PageProps>();
    const user = props.auth?.user ?? null;

    const [currentLocale, setCurrentLocale] = useState<AppLocale>(() => {
        const active = i18n.locale;
        return active === 'fr' || active === 'en' ? active : 'en';
    });

    function handleLanguageChange(newLocale: AppLocale) {
        if (newLocale === currentLocale) return;

        setCurrentLocale(newLocale);
        applyLocale(newLocale);

        if (user) {
            router.patch(
                '/profile/preferences',
                {
                    preferences: {
                        ...(user.preferences ?? {}),
                        language: newLocale,
                    },
                },
                {
                    preserveScroll: true,
                    preserveState: true,
                    onError: (err) => {
                        console.error('Failed to save language preference:', err);
                    },
                },
            );
        }
    }

    return (
        <DropdownMenu>
            <DropdownMenuTrigger render={<Button
                type="button"
                variant="outline"
                className="gap-2 rounded-xl border-2 font-bold uppercase"
            >
                {currentLocale}
            </Button>}>

            </DropdownMenuTrigger>

            <DropdownMenuContent align="end" className="rounded-xl border-2">
                {AVAILABLE_LOCALES.map((loc) => (
                    <DropdownMenuItem
                        key={loc}
                        className="cursor-pointer font-medium uppercase"
                        onClick={() => handleLanguageChange(loc)}
                    >
                        <span
                            className={cn(
                                currentLocale === loc && 'font-bold text-primary',
                            )}
                        >
                            {loc}
                        </span>
                    </DropdownMenuItem>
                ))}
            </DropdownMenuContent>
        </DropdownMenu>
    );
}