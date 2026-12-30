import {ReactNode, useEffect} from 'react';
import Footer from '@/components/navigation/Footer';
import MainNavbar from '@/components/navigation/Navbar/MainNavbar';
import { User } from '@/types/User';
import {applyPreferencesToDom, readStoredPreferences, UserPreferences} from "@/lib/preferences";


interface PublicLayoutProps {
    children: ReactNode;
    user?: User | null;
}

export default function PublicLayout({ children, user }: PublicLayoutProps) {
    const serverPrefs = (user as { preferences?: Partial<UserPreferences> | null } | null)?.preferences;

    useEffect(() => {
        applyPreferencesToDom(readStoredPreferences(serverPrefs));
    }, [serverPrefs]);

    return (
        <div className="min-h-screen bg-background text-foreground">
            <MainNavbar />
            <main className="container mx-auto p-6">{children}</main>
            <Footer />
        </div>
    );
}
