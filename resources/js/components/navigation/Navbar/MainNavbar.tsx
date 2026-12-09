import { useState } from 'react';
import { Link } from '@inertiajs/react';
import { LogOut, Menu, User as UserIcon } from 'lucide-react';
import { LanguageSwitcher } from '@/components/navigation/Navbar/LanguageSwitcher';
import ModeToggle from '@/components/navigation/Navbar/ModeToggle';
import NavUserComponents from '@/components/navigation/Navbar/NavUserComponents';
import { Button } from '@/components/ui/button';
import {
    Sheet,
    SheetContent,
    SheetHeader,
    SheetTitle,
    SheetTrigger,
} from '@/components/ui/sheet';
import type { User } from '@/types/User';
import {useAuthUser} from "@/hooks/useAuthUser";

function getAvatarSrc(avatarUrl?: string | null): string {
    return avatarUrl ? `/storage/avatars/${avatarUrl}` : '/storage/avatars/default.svg';
}

export default function MainNavbar() {
    const user = useAuthUser();
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

    return (
        <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-backdrop-filter:bg-background/60">
            <div className="flex h-16 items-center justify-between gap-4 px-4 md:px-8">
                <div className="flex min-w-0 items-center gap-6">
                    <Sheet
                        open={isMobileMenuOpen}
                        onOpenChange={setIsMobileMenuOpen}
                    >
                        <SheetTrigger
                            render={
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    className="shrink-0 md:hidden"
                                />
                            }
                        >
                            <Menu className="h-5 w-5" />
                            <span className="sr-only">Toggle menu</span>
                        </SheetTrigger>

                        <SheetContent
                            side="left"
                            className="flex w-75 flex-col justify-between"
                        >
                            <div className="flex h-full flex-col">
                                <SheetHeader className="border-b pb-4">
                                    <SheetTitle className="text-left">
                                        Home Recipes
                                    </SheetTitle>
                                </SheetHeader>

                                <nav className="mt-6 flex flex-col gap-2">
                                    <Link
                                        href="/"
                                        onClick={() =>
                                            setIsMobileMenuOpen(false)
                                        }
                                        className="flex items-center rounded-md p-3 text-sm font-medium hover:bg-accent"
                                    >
                                        Home
                                    </Link>
                                    <Link
                                        href="/recipes"
                                        onClick={() =>
                                            setIsMobileMenuOpen(false)
                                        }
                                        className="flex items-center rounded-md p-3 text-sm font-medium hover:bg-accent"
                                    >
                                        Recipes
                                    </Link>
                                </nav>

                                <div className="mt-auto border-t pt-4">
                                    <div className="flex items-center justify-between px-2 py-2">
                                        <span className="text-sm font-medium">
                                            Appearance
                                        </span>
                                        <ModeToggle />
                                    </div>
                                    <div className="flex items-center justify-between px-2 py-2">
                                        <span className="text-sm font-medium">
                                            Language
                                        </span>
                                        <LanguageSwitcher />
                                    </div>
                                </div>

                                {user ? (
                                    <div className="mt-4 flex flex-col gap-2 border-t pt-4 pb-6">
                                        <div className="mb-2 flex items-center gap-3 px-2">
                                            <img
                                                src={getAvatarSrc(user.avatar_url)}
                                                alt="avatar"
                                                className="h-10 w-10 rounded-full border object-cover"
                                            />
                                            <div className="flex flex-col overflow-hidden">
                                                <span className="truncate text-sm font-semibold">
                                                    {user.username}
                                                </span>
                                                <span className="truncate text-xs text-muted-foreground">
                                                    {user.email}
                                                </span>
                                            </div>
                                        </div>
                                        <Link
                                            href="/profile"
                                            onClick={() =>
                                                setIsMobileMenuOpen(false)
                                            }
                                            className="flex items-center gap-2 rounded-md p-2 text-sm hover:bg-accent"
                                        >
                                            <UserIcon className="h-4 w-4" />
                                            Profile
                                        </Link>
                                        <Link
                                            href="/logout"
                                            method="post"
                                            as="button"
                                            onClick={() =>
                                                setIsMobileMenuOpen(false)
                                            }
                                            className="flex w-full items-center gap-2 rounded-md p-2 text-left text-sm text-destructive hover:bg-destructive/10"
                                        >
                                            <LogOut className="h-4 w-4" />
                                            Logout
                                        </Link>
                                    </div>
                                ) : (
                                    <div className="mt-4 flex flex-col gap-2 border-t pt-4 pb-6">
                                        <Button
                                            variant="outline"
                                            render={<Link href="/login" />}
                                            onClick={() =>
                                                setIsMobileMenuOpen(false)
                                            }
                                        >
                                            Login
                                        </Button>
                                        <Button
                                            render={<Link href="/register" />}
                                            onClick={() =>
                                                setIsMobileMenuOpen(false)
                                            }
                                        >
                                            Register
                                        </Button>
                                    </div>
                                )}
                            </div>
                        </SheetContent>
                    </Sheet>

                    <Link
                        href="/"
                        className="flex shrink-0 items-center gap-2 text-xl font-bold tracking-tight whitespace-nowrap"
                    >
                        <span>🍳</span>
                        <span className="hidden lg:inline-block">
                            Home Recipes
                        </span>
                    </Link>

                    <nav className="hidden items-center gap-6 md:flex">
                        <Link
                            href="/recipes"
                            className="text-sm font-medium whitespace-nowrap text-muted-foreground transition-colors hover:text-foreground"
                        >
                            Recipes
                        </Link>
                    </nav>
                </div>

                <div className="flex shrink-0 items-center gap-2 whitespace-nowrap">
                    <NavUserComponents user={user} />
                </div>
            </div>
        </header>
    );
}