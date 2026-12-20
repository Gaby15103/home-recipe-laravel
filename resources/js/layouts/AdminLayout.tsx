import {useState, type ReactNode} from 'react';
import {Link, router, usePage} from '@inertiajs/react';
import {
    Book,
    ChevronDown,
    Folder,
    Home,
    LayoutGrid,
    LogOut,
    Menu,
    Search,
    Settings,
} from 'lucide-react';
import {Button} from '@/components/ui/button';
import {Input} from '@/components/ui/input';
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
import {Collapsible, CollapsibleContent, CollapsibleTrigger} from '@/components/ui/collapsible';

export interface BreadcrumbItem {
    title: string;
    href?: string;
}

interface NavSubItem {
    title: string;
    href: string;
}

interface NavItem {
    title: string;
    href?: string;
    icon: typeof Home;
    items?: NavSubItem[];
}

interface AuthUser {
    id: string | number;
    name?: string;
    username?: string;
    email?: string;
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
    {title: 'Return to client', href: '/recipe', icon: Home},
    {title: 'Dashboard.tsx', href: '/admin/dashboard', icon: LayoutGrid},
    {
        title: 'Recipes',
        icon: Book,
        items: [
            {title: 'List', href: '/recipe'},
            {title: 'Create', href: '/admin/recipe/create'},
        ],
    },
];

const FOOTER_NAV: NavItem[] = [
    {title: 'GitHub Repo', href: 'https://github.com/Gaby15103', icon: Folder},
];

function isPathActive(currentUrl: string, href?: string): boolean {
    if (!href) return false;
    const cleanCurrent = currentUrl.split('?')[0];
    return cleanCurrent === href || (href !== '/' && cleanCurrent.startsWith(`${href}/`));
}

export default function AdminLayout({breadcrumbs = [], children}: AdminLayoutProps) {
    const {url, props} = usePage<SharedProps>();
    const user = props.auth?.user ?? null;
    const [headerSearch, setHeaderSearch] = useState('');

    function submitHeaderSearch(e: React.FormEvent) {
        e.preventDefault();
        const q = headerSearch.trim();
        router.get('/recipe', q ? {search: q} : {}, {preserveScroll: true});
    }

    function handleLogout() {
        router.post('/logout');
    }

    return (
        <SidebarProvider defaultOpen>
            <div className="flex h-screen w-full overflow-hidden">
                <Sidebar collapsible="icon" variant="inset">
                    <SidebarHeader>
                        <SidebarMenu>
                            <SidebarMenuItem>
                                <SidebarMenuButton size="lg" render={
                                                                  <Link href="/admin/dashboard"
                                                                        className="flex items-center gap-2 font-black tracking-tight">
                                                                     <Menu className="h-4 w-4 shrink-0"/>
                                                                     <span
                                                                         className="truncate group-data-[collapsible=icon]:hidden">ADMIN</span>
                                                                 </Link>
                                                             }>
                                </SidebarMenuButton>
                            </SidebarMenuItem>
                        </SidebarMenu>
                    </SidebarHeader>

                    <SidebarContent>
                        <SidebarGroupLabel>Platform</SidebarGroupLabel>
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
                                                <SidebarMenuButton render={
                                                                        <Link href={item.href!}>
                                                                           <Icon className="h-4 w-4 shrink-0"/>
                                                                           <span>{item.title}</span>
                                                                       </Link>
                                                                   } isActive={isPathActive(url, item.href)}
                                                                   tooltip={item.title}>
                                                </SidebarMenuButton>
                                            </SidebarMenuItem>
                                        );
                                    }

                                    return (
                                        <Collapsible key={item.title} defaultOpen={branchActive}
                                                     className="group/collapsible">
                                            <SidebarMenuItem>
                                                <CollapsibleTrigger render={
                                                                         <SidebarMenuButton tooltip={item.title}>
                                                                            <Icon className="h-4 w-4 shrink-0"/>
                                                                            <span
                                                                                className="flex-1 text-left">{item.title}</span>
                                                                            <ChevronDown
                                                                                className="h-4 w-4 transition-transform duration-200 group-data-[state=open]/collapsible:rotate-180"/>
                                                                        </SidebarMenuButton>
                                                                    }>
                                                </CollapsibleTrigger>
                                                <CollapsibleContent>
                                                    <SidebarMenuSub>
                                                        {item.items!.map((sub) => (
                                                            <SidebarMenuSubItem key={sub.title}>
                                                                <SidebarMenuSubButton render={
                                                                                           <Link
                                                                                              href={sub.href}>{sub.title}</Link>
                                                                                      }
                                                                                      isActive={isPathActive(url, sub.href)}>

                                                                </SidebarMenuSubButton>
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

                    <SidebarFooter>
                        <SidebarGroup className="p-0">
                            <SidebarGroupContent>
                                <SidebarMenu>
                                    {FOOTER_NAV.map((item) => {
                                        const Icon = item.icon;
                                        return (
                                            <SidebarMenuItem key={item.title}>
                                                <SidebarMenuButton render={
                                                                        <a href={item.href} target="_blank"
                                                                           rel="noopener noreferrer">
                                                                           <Icon className="h-4 w-4 shrink-0"/>
                                                                           <span>{item.title}</span>
                                                                       </a>
                                                                   } tooltip={item.title}>

                                                </SidebarMenuButton>
                                            </SidebarMenuItem>
                                        );
                                    })}
                                </SidebarMenu>
                            </SidebarGroupContent>
                        </SidebarGroup>

                        <SidebarMenu>
                            <SidebarMenuItem>
                                <DropdownMenu>
                                    <DropdownMenuTrigger render={
                                                              <SidebarMenuButton size="lg"
                                                                                 className="data-[state=open]:bg-sidebar-accent">
                                                                 <div
                                                                     className="flex flex-col text-left text-xs leading-tight">
                        <span className="truncate font-semibold">
                          {user?.name ?? user?.username ?? 'admin'}
                        </span>
                                                                     {user?.email && (
                                                                         <span
                                                                             className="truncate text-muted-foreground">{user.email}</span>
                                                                     )}
                                                                 </div>
                                                             </SidebarMenuButton>
                                                         }>
                                    </DropdownMenuTrigger>
                                    <DropdownMenuContent className="w-56 rounded-lg" side="top" align="end"
                                                         sideOffset={4}>
                                        <DropdownMenuLabel className="font-normal">
                                            <div className="flex flex-col space-y-0.5">
                        <span className="text-sm font-medium">
                          {user?.name ?? user?.username ?? 'Account'}
                        </span>
                                                {user?.email && (
                                                    <span className="text-xs text-muted-foreground">{user.email}</span>
                                                )}
                                            </div>
                                        </DropdownMenuLabel>
                                        <DropdownMenuSeparator/>
                                        <DropdownMenuGroup>
                                            <DropdownMenuItem render={
                                                                   <Link href="/admin/settings"
                                                                         className="flex w-full cursor-pointer items-center">
                                                                      <Settings className="mr-2 h-4 w-4"/>
                                                                      Settings
                                                                  </Link>
                                                              }>

                                            </DropdownMenuItem>
                                        </DropdownMenuGroup>
                                        <DropdownMenuSeparator/>
                                        <DropdownMenuItem render={
                                                               <Button
                                                                  type="button"
                                                                  variant="ghost"
                                                                  onClick={handleLogout}
                                                                  className="flex w-full justify-start px-2 py-1.5 text-sm font-medium text-muted-foreground hover:text-foreground"
                                                              >
                                                                  <LogOut className="mr-2 h-4 w-4"/>
                                                                  Log out
                                                              </Button>
                                                          }>

                                        </DropdownMenuItem>
                                    </DropdownMenuContent>
                                </DropdownMenu>
                            </SidebarMenuItem>
                        </SidebarMenu>
                    </SidebarFooter>
                </Sidebar>

                <SidebarInset className="flex min-h-0 flex-1 flex-col overflow-hidden">
                    <header
                        className="sticky top-0 z-20 flex h-16 shrink-0 items-center justify-between gap-2 border-b border-sidebar-border/70 px-4 md:px-6">
                        <div className="flex items-center gap-2">
                            <SidebarTrigger className="-ml-1"/>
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
                                                        className={isLast ? 'font-medium text-foreground' : 'text-muted-foreground'}>
                            {item.title}
                          </span>
                                                )}
                      </span>
                                        );
                                    })}
                                </nav>
                            )}
                        </div>

                        <form onSubmit={submitHeaderSearch} className="relative hidden md:block">
                            <Search
                                className="absolute top-1/2 left-2.5 h-4 w-4 -translate-y-1/2 text-muted-foreground"/>
                            <Input
                                value={headerSearch}
                                onChange={(e) => setHeaderSearch(e.target.value)}
                                placeholder="Search recipes..."
                                className="h-9 w-60 pl-8"
                            />
                        </form>
                    </header>

                    <main className="min-h-0 flex-1 overflow-y-auto px-4 py-6 md:px-6">
                        <div className="mx-auto w-full max-w-6xl">{children}</div>
                    </main>
                </SidebarInset>
            </div>
        </SidebarProvider>
    );
}