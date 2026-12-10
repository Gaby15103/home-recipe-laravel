import {Link} from '@inertiajs/react';
import {
    Heart,
    LayoutDashboard,
    LogOut,
    LucideUserRoundCog,
    User as UserIcon,
    Utensils,
} from 'lucide-react';
import {LanguageSwitcher} from '@/components/navigation/Navbar/LanguageSwitcher';
import ModeToggle from './ModeToggle';
import {Button} from '@/components/ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuGroup,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import type {User} from '@/types/User';

interface NavUserComponentsProps {
    user?: User | null;
}

function getAvatarSrc(avatarUrl?: string | null): string {
    return avatarUrl ? `/storage/avatars/${avatarUrl}` : '/storage/avatars/default.svg';
}

export default function NavUserComponents({user}: NavUserComponentsProps) {
    console.log(user);
    const isAdminOrMod =
        user?.role === 'ADMIN' || user?.role === 'MODERATOR';

    return (
        <div className="flex items-center gap-2">
            <div className="hidden md:flex items-center gap-2">
                <LanguageSwitcher/>
                <ModeToggle/>
            </div>

            <div className="hidden md:flex items-center gap-2">
                {user ? (
                    <DropdownMenu>
                        <DropdownMenuTrigger
                            render={
                                <Button
                                    variant="ghost"
                                    className="flex items-center gap-2 px-2"
                                >
                                    <img
                                        src={getAvatarSrc(user.avatar_url)}
                                        alt="avatar"
                                        className="h-8 w-8 rounded-full object-cover"
                                    />
                                    <span className="hidden sm:inline text-sm font-medium">
                                {user.username}
                            </span>
                                </Button>
                            }
                        >
                        </DropdownMenuTrigger>

                        <DropdownMenuContent className="w-56" align="end">
                            <DropdownMenuGroup>
                                <DropdownMenuLabel className="font-normal">
                                    <div className="flex flex-col space-y-1">
                                        <p className="text-sm font-medium leading-none">
                                            {user.username}
                                        </p>
                                        <p className="text-xs leading-none text-muted-foreground">
                                            {user.email}
                                        </p>
                                    </div>
                                </DropdownMenuLabel>
                            </DropdownMenuGroup>

                            <DropdownMenuSeparator/>

                            <DropdownMenuItem
                                render={
                                    <Link
                                        href="/profile"
                                        className="flex w-full cursor-pointer items-center"
                                    />
                                }
                            >
                                <UserIcon className="mr-2 h-4 w-4"/>
                                Profile
                            </DropdownMenuItem>

                            <DropdownMenuItem
                                render={
                                    <Link
                                        href="/favorite"
                                        className="flex w-full cursor-pointer items-center"
                                    />
                                }
                            >
                                <Heart className="mr-2 h-4 w-4"/>
                                Favorite
                            </DropdownMenuItem>

                            <DropdownMenuItem
                                render={
                                    <Link
                                        href="/settings"
                                        className="flex w-full cursor-pointer items-center"
                                    />
                                }
                            >
                                <LucideUserRoundCog className="mr-2 h-4 w-4"/>
                                Settings
                            </DropdownMenuItem>

                            <DropdownMenuItem
                                render={
                                    <Link
                                        href="/studio"
                                        className="flex w-full cursor-pointer items-center"
                                    />
                                }
                            >
                                <Utensils className="mr-2 h-4 w-4"/>
                                Studio
                            </DropdownMenuItem>

                            {isAdminOrMod && (
                                <DropdownMenuItem
                                    render={
                                        <Link
                                            href="/admin-dashboard"
                                            className="flex w-full cursor-pointer items-center"
                                        />
                                    }
                                >
                                    <LayoutDashboard className="mr-2 h-4 w-4"/>
                                    Admin Dashboard
                                </DropdownMenuItem>
                            )}

                            <DropdownMenuSeparator/>

                            <DropdownMenuItem
                                className="cursor-pointer text-destructive focus:bg-destructive focus:text-destructive-foreground"
                                render={
                                    <Link
                                        href="/logout"
                                        method="post"
                                        as="button"
                                        className="flex w-full items-center text-left"
                                    />
                                }
                            >
                                <LogOut className="mr-2 h-4 w-4"/>
                                Logout
                            </DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>
                ) : (
                    <div className="flex items-center gap-2">
                        <Button
                            variant="ghost"
                            render={<Link href="/login"/>}
                        >
                            Login
                        </Button>
                        <Button render={<Link href="/register"/>}>
                            Register
                        </Button>
                    </div>
                )}
            </div>
        </div>
    );
}