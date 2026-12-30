import { type ReactNode, useEffect, useState } from 'react';
import { Link, router, usePage } from '@inertiajs/react';
import { i18n } from '@lingui/core';
import {
    Book,
    ChevronDown,
    ChevronUp,
    ChefHat,
    Folder,
    Home,
    LayoutGrid,
    LogOut,
    Menu,
    MessageSquareWarning,
    Package,
    Ruler,
    Search,
    Settings,
    SlidersHorizontal,
    Tag,
    Users,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarGroup,
    SidebarGroupContent,
    SidebarGroupLabel,
    SidebarHeader,
    SidebarInset,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
    SidebarMenuSub,
    SidebarMenuSubButton,
    SidebarMenuSubItem,
    SidebarProvider,
    SidebarTrigger,
} from '@/components/ui/sidebar';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuGroup,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { useTheme, type StoredPreferences } from '@/components/theme-provider';
import type { BreadcrumbItem, NavItem } from '@/types/NavItem';

interface AuthUser {
    id: string | number;
    name?: string;
    username?: string;
    email?: string;
    preferences?: StoredPreferences | null;
}

interface SharedProps {
    auth?: {
        user?: AuthUser | null;
    };
    [key: string]: unknown;
}

interface AdminLayoutProps {
    breadcrumbs?: BreadcrumbItem[];
    children: ReactNode;
}

const MAIN_NAV: NavItem[] = [
    { title: 'Overview', href: '/admin', icon: LayoutGrid },
    {
        title: 'Recipes',
        href: '/admin/recipe',
        icon: Book,
        items: [
            { title: 'Catalog', href: '/admin/recipe' },
            { title: 'Create', href: '/admin/recipe/create' },
        ],
    },
    { title: 'Ingredients', href: '/admin/ingredients', icon: Package },
    { title: 'Units', href: '/admin/units', icon: Ruler },
    { title: 'Tags', href: '/admin/tags', icon: Tag },
    { title: 'Users', href: '/admin/users', icon: Users },
    { title: 'Moderation', href: '/admin/moderation', icon: MessageSquareWarning },
    { title: 'Site Settings', href: '/admin/site-settings', icon: SlidersHorizontal },
];

const FOOTER_NAV: NavItem[] = [
    { title: 'GitHub Repo', href: 'https://github.com/Gaby15103', icon: Folder },
];

function isPathActive(currentUrl: string, href?: string): boolean {
    if (!href) return false;
    const cleanCurrent = currentUrl.split('?')[0];
    if (href === '/admin') return cleanCurrent === '/admin' || cleanCurrent === '/admin/dashboard';
    return cleanCurrent === href || cleanCurrent.startsWith(`${href}/`);
}

export default function AdminLayout({ breadcrumbs = [], children }: AdminLayoutProps) {
    const { url, props } = usePage<SharedProps>();
    const user = props.auth?.user ?? null;
    const { syncFromPreferences } = useTheme();
    const [headerSearch, setHeaderSearch] = useState('');

    const isOnAdminDashboard =
        url.split('?')[0] === '/admin' || url.split('?')[0] === '/admin/dashboard';

    useEffect(() => {
        if (user?.preferences) {
            syncFromPreferences(user.preferences);
        }
    }, [user?.preferences, syncFromPreferences]);

    function submitHeaderSearch(e: React.FormEvent) {
        e.preventDefault();
        const q = headerSearch.trim();
        router.get('/admin/recipe', q ? { search: q } : {}, { preserveScroll: true });
    }

    function handleLogout() {
        router.post('/logout');
    }

    const displayName = user?.name ?? user?.username ?? 'admin';

    return (
        <SidebarProvider defaultOpen>
            <div className="flex h-screen w-full overflow-hidden bg-[var(--bg)] text-[var(--text)]">
                <Sidebar collapsible="icon" variant="inset">
                    <SidebarHeader className="border-b border-sidebar-border/60">
                        <SidebarMenu>
                            <SidebarMenuItem>
                                <SidebarMenuButton
                                    size="lg"
                                    render={
                                        <Link
                                            href="/admin"
                                            className="flex items-center gap-2.5 font-serif text-base font-semibold tracking-tight"
                                        >
                                            <Menu className="h-4 w-4 shrink-0" />
                                            <span className="truncate group-data-[collapsible=icon]:hidden">
                                                {i18n._('Administration')}
                                            </span>
                                        </Link>
                                    }
                                />
                            </SidebarMenuItem>
                        </SidebarMenu>
                    </SidebarHeader>

                    <SidebarContent>
                        <SidebarGroupLabel>{i18n._('Site Management')}</SidebarGroupLabel>
                        <SidebarGroup className="px-2 py-0">
                            <SidebarMenu>
                                {MAIN_NAV.map((item) => {
                                    const Icon = item.icon;
                                    const hasChildren = Boolean(item.items?.length);
                                    const branchActive =
                                        isPathActive(url, item.href) ||
                                        Boolean(item.items?.some((sub) => isPathActive(url, sub.href)));

                                    if (!hasChildren) {
                                        return (
                                            <SidebarMenuItem key={item.title}>
                                                <SidebarMenuButton
                                                    render={
                                                        <Link href={item.href!}>
                                                            <Icon className="h-4 w-4 shrink-0" />
                                                            <span>{i18n._(item.title)}</span>
                                                        </Link>
                                                    }
                                                    isActive={isPathActive(url, item.href)}
                                                    tooltip={i18n._(item.title)}
                                                />
                                            </SidebarMenuItem>
                                        );
                                    }

                                    return (
                                        <Collapsible
                                            key={item.title}
                                            defaultOpen={branchActive}
                                            className="group/collapsible"
                                        >
                                            <SidebarMenuItem>
                                                <CollapsibleTrigger
                                                    render={
                                                        <SidebarMenuButton
                                                            isActive={branchActive}
                                                            tooltip={i18n._(item.title)}
                                                        >
                                                            <Icon className="h-4 w-4 shrink-0" />
                                                            <span className="flex-1 text-left">
                                                                {i18n._(item.title)}
                                                            </span>
                                                            <ChevronDown className="h-4 w-4 transition-transform duration-200 group-data-[state=open]/collapsible:rotate-180" />
                                                        </SidebarMenuButton>
                                                    }
                                                />
                                                <CollapsibleContent>
                                                    <SidebarMenuSub>
                                                        {item.items!.map((sub) => (
                                                            <SidebarMenuSubItem key={sub.title}>
                                                                <SidebarMenuSubButton
                                                                    render={
                                                                        <Link href={sub.href}>
                                                                            {i18n._(sub.title)}
                                                                        </Link>
                                                                    }
                                                                    isActive={isPathActive(url, sub.href)}
                                                                />
                                                            </SidebarMenuSubItem>
                                                        ))}
                                                    </SidebarMenuSub>
                                                </CollapsibleContent>
                                            </SidebarMenuItem>
                                        </Collapsible>
                                    );
                                })}
                            </SidebarMenu>
                        </SidebarGroup>
                    </SidebarContent>

                    <SidebarFooter className="border-t border-sidebar-border/60">
                        <SidebarGroup className="p-0">
                            <SidebarGroupContent>
                                <SidebarMenu>
                                    {FOOTER_NAV.map((item) => {
                                        const Icon = item.icon;
                                        return (
                                            <SidebarMenuItem key={item.title}>
                                                <SidebarMenuButton
                                                    render={
                                                        <a
                                                            href={item.href}
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                        >
                                                            <Icon className="h-4 w-4 shrink-0" />
                                                            <span>{i18n._(item.title)}</span>
                                                        </a>
                                                    }
                                                    tooltip={i18n._(item.title)}
                                                />
                                            </SidebarMenuItem>
                                        );
                                    })}
                                </SidebarMenu>
                            </SidebarGroupContent>
                        </SidebarGroup>

                        <SidebarMenu>
                            <SidebarMenuItem>
                                <DropdownMenu>
                                    <DropdownMenuTrigger
                                        render={
                                            <SidebarMenuButton
                                                size="lg"
                                                className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
                                            >
                                                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--accent-soft)] text-xs font-semibold text-[var(--accent)]">
                                                    {displayName.slice(0, 2).toUpperCase()}
                                                </div>
                                                <div className="flex min-w-0 flex-1 flex-col text-left text-xs leading-tight">
                                                    <span className="truncate font-semibold">
                                                        {displayName}
                                                    </span>
                                                    {user?.email && (
                                                        <span className="truncate text-muted-foreground">
                                                            {user.email}
                                                        </span>
                                                    )}
                                                </div>
                                                <ChevronUp className="h-4 w-4 shrink-0 text-muted-foreground" />
                                            </SidebarMenuButton>
                                        }
                                    />
                                    <DropdownMenuContent
                                        className="w-60 rounded-xl"
                                        side="top"
                                        align="end"
                                        sideOffset={6}
                                    >
                                        <DropdownMenuGroup>
                                            <DropdownMenuLabel className="font-normal">
                                                <div className="flex flex-col space-y-0.5">
                                                    <span className="text-sm font-medium">{displayName}</span>
                                                    {user?.email && (
                                                        <span className="text-xs text-muted-foreground">{user.email}</span>
                                                    )}
                                                </div>
                                            </DropdownMenuLabel>
                                        </DropdownMenuGroup>
                                        <DropdownMenuSeparator />
                                        <DropdownMenuGroup>
                                            {!isOnAdminDashboard && (
                                                <DropdownMenuItem
                                                    render={
                                                        <Link
                                                            href="/admin"
                                                            className="flex w-full cursor-pointer items-center"
                                                        >
                                                            <LayoutGrid className="mr-2 h-4 w-4" />
                                                            {i18n._('Admin Dashboard')}
                                                        </Link>
                                                    }
                                                />
                                            )}
                                            <DropdownMenuItem
                                                render={
                                                    <Link
                                                        href="/studio"
                                                        className="flex w-full cursor-pointer items-center"
                                                    >
                                                        <ChefHat className="mr-2 h-4 w-4" />
                                                        {i18n._('Open Studio')}
                                                    </Link>
                                                }
                                            />
                                            <DropdownMenuItem
                                                render={
                                                    <Link
                                                        href="/recipe"
                                                        className="flex w-full cursor-pointer items-center"
                                                    >
                                                        <Home className="mr-2 h-4 w-4" />
                                                        {i18n._('Return to site')}
                                                    </Link>
                                                }
                                            />
                                            <DropdownMenuItem
                                                render={
                                                    <Link
                                                        href="/admin/settings"
                                                        className="flex w-full cursor-pointer items-center"
                                                    >
                                                        <Settings className="mr-2 h-4 w-4" />
                                                        {i18n._('Account Settings')}
                                                    </Link>
                                                }
                                            />
                                        </DropdownMenuGroup>
                                        <DropdownMenuSeparator />
                                        <DropdownMenuItem
                                            render={
                                                <Button
                                                    type="button"
                                                    variant="ghost"
                                                    onClick={handleLogout}
                                                    className="flex w-full justify-start px-2 py-1.5 text-sm font-medium text-muted-foreground hover:text-foreground"
                                                >
                                                    <LogOut className="mr-2 h-4 w-4" />
                                                    {i18n._('Log out')}
                                                </Button>
                                            }
                                        />
                                    </DropdownMenuContent>
                                </DropdownMenu>
                            </SidebarMenuItem>
                        </SidebarMenu>
                    </SidebarFooter>
                </Sidebar>

                <SidebarInset className="flex min-h-0 flex-1 flex-col overflow-hidden bg-[var(--bg)]">
                    <header className="sticky top-0 z-20 flex h-16 shrink-0 items-center justify-between gap-3 border-b border-border/70 bg-[var(--surface)]/90 px-4 backdrop-blur md:px-6">
                        <div className="flex min-w-0 items-center gap-2">
                            <SidebarTrigger className="-ml-1" />
                            {breadcrumbs.length > 0 && (
                                <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-sm">
                                    {breadcrumbs.map((item, index) => {
                                        const isLast = index === breadcrumbs.length - 1;
                                        return (
                                            <span key={`${item.title}-${index}`} className="flex items-center gap-1.5">
                                                {index > 0 && <span className="text-muted-foreground">/</span>}
                                                {item.href && !isLast ? (
                                                    <Link
                                                        href={item.href}
                                                        className="text-muted-foreground transition-colors hover:text-foreground"
                                                    >
                                                        {item.title}
                                                    </Link>
                                                ) : (
                                                    <span
                                                        className={
                                                            isLast
                                                                ? 'font-medium text-foreground'
                                                                : 'text-muted-foreground'
                                                        }
                                                    >
                                                        {item.title}
                                                    </span>
                                                )}
                                            </span>
                                        );
                                    })}
                                </nav>
                            )}
                        </div>

                        <div className="flex items-center gap-2">
                            <form onSubmit={submitHeaderSearch} className="relative hidden md:block">
                                <Search className="absolute top-1/2 left-2.5 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                                <Input
                                    value={headerSearch}
                                    onChange={(e) => setHeaderSearch(e.target.value)}
                                    placeholder={i18n._('Search recipes...')}
                                    className="h-9 w-64 pl-8"
                                />
                            </form>
                            <Button variant="outline" size="sm" render={<Link href="/studio" />}>
                                <ChefHat className="mr-1.5 h-4 w-4" />
                                {i18n._('Open Studio')}
                            </Button>
                            <Button size="sm" render={<Link href="/admin/recipe/create" />}>
                                + {i18n._('New Recipe')}
                            </Button>
                        </div>
                    </header>

                    <main className="min-h-0 flex-1 overflow-y-auto px-4 py-6 md:px-6">
                        <div className="w-full min-w-0">{children}</div>
                    </main>
                </SidebarInset>
            </div>
        </SidebarProvider>
    );
}