import { createContext, useCallback, useContext, useEffect, useState } from 'react';

export type Theme = 'light' | 'dark' | 'dark-classic' | 'high-contrast' | 'system';
export type Accent = 'forest' | 'terracotta' | 'slate' | 'plum';

export interface StoredPreferences {
    theme?: Theme;
    language?: string;
    accent?: Accent;
    follow_system?: boolean;
}

type ThemeProviderProps = {
    children: React.ReactNode;
    defaultTheme?: Theme;
    defaultAccent?: Accent;
    storageKey?: string;
};

type ThemeProviderState = {
    theme: Theme;
    resolvedTheme: Exclude<Theme, 'system'>;
    accent: Accent;
    setTheme: (theme: Theme) => void;
    setAccent: (accent: Accent) => void;
    syncFromPreferences: (prefs: StoredPreferences) => void;
};

const VALID_THEMES: Theme[] = ['light', 'dark', 'dark-classic', 'high-contrast', 'system'];
const VALID_ACCENTS: Accent[] = ['forest', 'terracotta', 'slate', 'plum'];

function readPreferences(storageKey: string, defaultTheme: Theme, defaultAccent: Accent) {
    if (typeof window === 'undefined') {
        return { theme: defaultTheme, accent: defaultAccent, language: undefined as string | undefined };
    }
    try {
        const raw = window.localStorage.getItem(storageKey);
        if (!raw) {
            return { theme: defaultTheme, accent: defaultAccent, language: undefined };
        }
        // Support both JSON object and legacy plain-string theme values
        if (raw.startsWith('{')) {
            const parsed = JSON.parse(raw) as StoredPreferences;
            const theme = VALID_THEMES.includes(parsed.theme as Theme) ? (parsed.theme as Theme) : defaultTheme;
            const accent = VALID_ACCENTS.includes(parsed.accent as Accent) ? (parsed.accent as Accent) : defaultAccent;
            return { theme, accent, language: parsed.language };
        }
        const theme = VALID_THEMES.includes(raw as Theme) ? (raw as Theme) : defaultTheme;
        return { theme, accent: defaultAccent, language: undefined };
    } catch {
        return { theme: defaultTheme, accent: defaultAccent, language: undefined };
    }
}

function resolveTheme(theme: Theme, systemIsDark: boolean): Exclude<Theme, 'system'> {
    if (theme === 'high-contrast') return 'high-contrast';
    if (theme === 'system') return systemIsDark ? 'dark' : 'light';
    return theme;
}

function writePreferences(storageKey: string, theme: Theme, accent: Accent) {
    if (typeof window === 'undefined') return;
    try {
        let existing: StoredPreferences = {};
        const raw = window.localStorage.getItem(storageKey);
        if (raw?.startsWith('{')) {
            existing = JSON.parse(raw) as StoredPreferences;
        }
        const next: StoredPreferences = {
            ...existing,
            theme,
            accent,
            follow_system: theme === 'system',
        };
        window.localStorage.setItem(storageKey, JSON.stringify(next));
    } catch {
        // ignore storage errors
    }
}

const initialState: ThemeProviderState = {
    theme: 'system',
    resolvedTheme: 'light',
    accent: 'forest',
    setTheme: () => null,
    setAccent: () => null,
    syncFromPreferences: () => null,
};

const ThemeProviderContext = createContext<ThemeProviderState>(initialState);

export function ThemeProvider({
                                  children,
                                  defaultTheme = 'system',
                                  defaultAccent = 'forest',
                                  storageKey = 'home_recipe_preferences_v1',
                                  ...props
                              }: ThemeProviderProps) {
    const [theme, setThemeState] = useState<Theme>(
        () => readPreferences(storageKey, defaultTheme, defaultAccent).theme,
    );
    const [accent, setAccentState] = useState<Accent>(
        () => readPreferences(storageKey, defaultTheme, defaultAccent).accent,
    );
    const [systemIsDark, setSystemIsDark] = useState<boolean>(() =>
        typeof window !== 'undefined' ? window.matchMedia('(prefers-color-scheme: dark)').matches : false,
    );

    useEffect(() => {
        if (typeof window === 'undefined') return;
        const media = window.matchMedia('(prefers-color-scheme: dark)');
        const onChange = () => setSystemIsDark(media.matches);
        onChange();
        media.addEventListener('change', onChange);
        return () => media.removeEventListener('change', onChange);
    }, []);

    const resolvedTheme = resolveTheme(theme, systemIsDark);

    useEffect(() => {
        if (typeof document === 'undefined') return;
        const root = document.documentElement;

        root.classList.remove('light', 'dark');
        root.classList.toggle('dark', resolvedTheme === 'dark' || resolvedTheme === 'dark-classic');
        if (resolvedTheme === 'light') {
            root.classList.add('light');
        }

        root.dataset.theme = resolvedTheme;
        root.dataset.accent = accent;
    }, [resolvedTheme, accent]);

    const setTheme = useCallback(
        (nextTheme: Theme) => {
            setThemeState(nextTheme);
            writePreferences(storageKey, nextTheme, accent);
        },
        [storageKey, accent],
    );

    const setAccent = useCallback(
        (nextAccent: Accent) => {
            setAccentState(nextAccent);
            writePreferences(storageKey, theme, nextAccent);
        },
        [storageKey, theme],
    );

    const syncFromPreferences = useCallback(
        (prefs: StoredPreferences) => {
            const nextTheme =
                prefs.follow_system
                    ? 'system'
                    : prefs.theme && VALID_THEMES.includes(prefs.theme)
                        ? prefs.theme
                        : theme;
            const nextAccent = prefs.accent && VALID_ACCENTS.includes(prefs.accent) ? prefs.accent : accent;

            setThemeState(nextTheme);
            setAccentState(nextAccent);
            writePreferences(storageKey, nextTheme, nextAccent);
        },
        [storageKey, theme, accent],
    );

    const value: ThemeProviderState = {
        theme,
        resolvedTheme,
        accent,
        setTheme,
        setAccent,
        syncFromPreferences,
    };

    return (
        <ThemeProviderContext.Provider {...props} value={value}>
            {children}
        </ThemeProviderContext.Provider>
    );
}

export const useTheme = () => {
    const context = useContext(ThemeProviderContext);

    if (context === undefined) throw new Error('useTheme must be used within a ThemeProvider');

    return context;
};