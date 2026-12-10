export interface UserPreferences {
    language?: 'en' | 'fr';
    theme?: 'light' | 'dark' | 'system';
}

export interface User {
    id: string;
    username: string;
    email: string;
    avatar_url?: string | null;
    preferences?: UserPreferences;
    email_verified_at?: string | null;
    created_at?: string;
    updated_at?: string;
    role: string;
}
