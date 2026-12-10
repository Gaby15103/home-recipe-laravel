import { usePage } from '@inertiajs/react';
import type { User } from '@/types/User';

export interface SharedPageProps {
    user?: User | null;
    [key: string]: unknown;
}

export function useAuthUser(): User | null {
    const { props } = usePage<SharedPageProps>();
    return props.user ?? null;
}
