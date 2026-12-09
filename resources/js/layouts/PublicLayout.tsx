import type { ReactNode } from 'react';
import Footer from "@/components/navigation/Footer"
import MainNavbar from "@/components/navigation/Navbar/MainNavbar";
import {User} from "@/types/User";

interface PublicLayoutProps {
    children: ReactNode;
    user?: User | null;
}


export default function PublicLayout({ children }: PublicLayoutProps) {
    return (
        <div className="min-h-screen bg-background text-foreground">
            <MainNavbar/>
            <main className="container mx-auto p-6">
                {children}
            </main>
            <Footer/>
        </div>
    );
}