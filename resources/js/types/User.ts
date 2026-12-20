export interface UserPreferences {
    language?: 'en' | 'fr';
    theme?: 'light' | 'dark' | 'system';
}

export interface Role {
    id: number;
    name: string;
    description: string;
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
    roles: Role[];
}

const PRIVILEGED_ROLES = new Set(['ADMIN', 'MODERATOR', 'SUPERUSER']);

export function hasPrivilegedRole(user?: Pick<User, 'roles'> | null): boolean {
    return (
        user?.roles?.some((role) => PRIVILEGED_ROLES.has(role.name.toUpperCase())) ??
        false
    );
}