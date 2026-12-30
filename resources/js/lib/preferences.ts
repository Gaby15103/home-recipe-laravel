export type ThemeMode = 'light' | 'dark' | 'dark-classic' | 'high-contrast';
export type AccentKey = 'forest' | 'terracotta' | 'slate' | 'plum';

export interface UserPreferences {
    theme: ThemeMode,
    language: string,
    accent?: AccentKey,
    follow_system?: boolean
}
const STORAGE_KEY = 'home_recipe_preferences_v1';

export function resolveEffectiveTheme(prefs: UserPreferences): ThemeMode {
    if (prefs.theme === 'high-contrast') return 'high-contrast';
    if (prefs.follow_system && typeof window !== 'undefined') {
        return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    }
    return prefs.theme ?? 'dark';
}
export function readStoredPreferences(fallback?: Partial<UserPreferences> | null): UserPreferences {
    let stored: Partial<UserPreferences> = {};
    if (typeof window !== 'undefined') {
        try {
            const raw = window.localStorage.getItem(STORAGE_KEY);
            if (raw) stored = JSON.parse(raw) as Partial<UserPreferences>;
        } catch {
            // ignore storage errors
        }
    }

    const merged: UserPreferences = {
        theme: (fallback?.theme ?? stored.theme ?? 'dark') as ThemeMode,
        language: fallback?.language ?? stored.language ?? 'fr',
        accent: (fallback?.accent ?? stored.accent ?? 'forest') as AccentKey,
        follow_system: fallback?.follow_system ?? stored.follow_system ?? false,
    };

    return merged;
}
export function persistPreferences(prefs: UserPreferences): void {
    if (typeof window === 'undefined') return;
    try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
    } catch {
        // ignore storage errors
    }
}
export function applyPreferencesToDom(prefs: UserPreferences): void {
    if (typeof document === 'undefined') return;
    const effective = resolveEffectiveTheme(prefs);
    const root = document.documentElement;

    root.dataset.theme = effective;
    root.dataset.accent = prefs.accent ?? 'forest';
    root.classList.toggle('dark', effective === 'dark' || effective === 'dark-classic');

    persistPreferences(prefs);
}