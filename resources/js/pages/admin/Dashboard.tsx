import { Link } from '@inertiajs/react';
import {
    ArrowUpRight,
    BookOpen,
    ChefHat,
    FileText,
    Plus,
    ScanLine,
    ShieldCheck,
    Users,
} from 'lucide-react';
import AdminLayout, { type BreadcrumbItem } from '@/layouts/AdminLayout';
import { Button } from '@/components/ui/button';
import type { RecipeView } from '@/types/Recipe';

export interface AdminDashboardStats {
    total_recipes: number;
    public_recipes: number;
    private_recipes: number;
    total_users: number;
    pending_reviews?: number;
}

export interface AdminDashboardProps {
    stats?: AdminDashboardStats;
    recent_recipes?: RecipeView[];
    can_view_all_scopes?: boolean;
}

const BREADCRUMBS: BreadcrumbItem[] = [
    { title: 'Admin', href: '/admin' },
    { title: 'Dashboard' },
];

const DEFAULT_STATS: AdminDashboardStats = {
    total_recipes: 0,
    public_recipes: 0,
    private_recipes: 0,
    total_users: 0,
    pending_reviews: 0,
};

export default function AdminDashboard({
                                           stats = DEFAULT_STATS,
                                           recent_recipes = [],
                                           can_view_all_scopes = false,
                                       }: AdminDashboardProps) {
    const safeStats = { ...DEFAULT_STATS, ...stats };

    const kpis = [
        {
            label: 'Total Recipes',
            value: safeStats.total_recipes,
            hint: `${safeStats.public_recipes} public · ${safeStats.private_recipes} private`,
            icon: BookOpen,
        },
        {
            label: 'Registered Users',
            value: safeStats.total_users,
            hint: 'Active accounts',
            icon: Users,
        },
        {
            label: 'Moderation Queue',
            value: safeStats.pending_reviews ?? 0,
            hint: 'Needs review',
            icon: ShieldCheck,
        },
        {
            label: 'Studio Access',
            value: 'Open',
            hint: 'All authenticated users',
            icon: ChefHat,
        },
    ];

    return (
        <AdminLayout breadcrumbs={BREADCRUMBS}>
            <div className="space-y-6">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight md:text-3xl">Admin Dashboard</h1>
                        <p className="text-sm text-muted-foreground">
                            Platform-wide overview. Use Studio for day-to-day recipe authoring and imports.
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                        <Button variant="outline" render={<Link href="/studio" />}>
                            <ChefHat className="mr-2 h-4 w-4" />
                            Open Studio
                        </Button>
                        <Button render={<Link href="/admin/recipe/create" />}>
                            <Plus className="mr-2 h-4 w-4" />
                            New Recipe
                        </Button>
                    </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    {kpis.map((item) => {
                        const Icon = item.icon;
                        return (
                            <div key={item.label} className="rounded-xl border bg-card p-4 shadow-sm">
                                <div className="flex items-center justify-between text-muted-foreground">
                  <span className="text-xs font-medium uppercase tracking-wider">
                    {item.label}
                  </span>
                                    <Icon className="h-4 w-4" />
                                </div>
                                <div className="mt-2 text-2xl font-bold">{item.value}</div>
                                <p className="mt-1 text-xs text-muted-foreground">{item.hint}</p>
                            </div>
                        );
                    })}
                </div>

                <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                    <section className="rounded-xl border bg-card p-5 shadow-sm lg:col-span-2">
                        <div className="mb-4 flex items-center justify-between">
                            <div>
                                <h2 className="text-base font-semibold">Recent Recipes</h2>
                                <p className="text-xs text-muted-foreground">
                                    {can_view_all_scopes
                                        ? 'Showing cross-user entries (scope enabled)'
                                        : 'Showing accessible entries'}
                                </p>
                            </div>
                            <Link
                                href={can_view_all_scopes ? '/recipe?scope=true' : '/recipe'}
                                className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
                            >
                                View all <ArrowUpRight className="h-3.5 w-3.5" />
                            </Link>
                        </div>

                        {recent_recipes.length > 0 ? (
                            <div className="divide-y">
                                {recent_recipes.map((recipe) => (
                                    <div
                                        key={recipe.id}
                                        className="flex items-center justify-between gap-4 py-3 first:pt-0 last:pb-0"
                                    >
                                        <div className="min-w-0">
                                            <Link
                                                href={`/recipe/${recipe.id}`}
                                                className="truncate text-sm font-medium hover:text-primary"
                                            >
                                                {recipe.title}
                                            </Link>
                                            <p className="text-xs text-muted-foreground">
                                                {recipe.author ?? 'Unknown author'} · {recipe.source_locale.toUpperCase()}
                                                {recipe.is_private ? ' · Private' : ''}
                                            </p>
                                        </div>
                                        <Button variant="ghost" size="sm" render={<Link href={`/recipe/${recipe.id}/edit`} />}>
                                            Edit
                                        </Button>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <p className="py-8 text-center text-sm text-muted-foreground">
                                No recipes recorded yet.
                            </p>
                        )}
                    </section>

                    <section className="space-y-4 rounded-xl border bg-card p-5 shadow-sm">
                        <div>
                            <h2 className="text-base font-semibold">Workspaces & Shortcuts</h2>
                            <p className="text-xs text-muted-foreground">
                                Jump between moderation and creator workflows.
                            </p>
                        </div>

                        <div className="space-y-2">
                            <Link
                                href="/studio"
                                className="flex items-center justify-between rounded-lg border p-3 transition-colors hover:bg-muted/50"
                            >
                                <div className="flex items-center gap-3">
                                    <ChefHat className="h-4 w-4 text-primary" />
                                    <div>
                                        <div className="text-sm font-medium">Creator Studio</div>
                                        <div className="text-xs text-muted-foreground">Drafts, edits & versions</div>
                                    </div>
                                </div>
                                <ArrowUpRight className="h-4 w-4 text-muted-foreground" />
                            </Link>

                            <Link
                                href="/recipe/ocr"
                                className="flex items-center justify-between rounded-lg border p-3 transition-colors hover:bg-muted/50"
                            >
                                <div className="flex items-center gap-3">
                                    <ScanLine className="h-4 w-4 text-primary" />
                                    <div>
                                        <div className="text-sm font-medium">OCR Recipe Import</div>
                                        <div className="text-xs text-muted-foreground">Scan cards & photos</div>
                                    </div>
                                </div>
                                <ArrowUpRight className="h-4 w-4 text-muted-foreground" />
                            </Link>

                            <Link
                                href="/recipe"
                                className="flex items-center justify-between rounded-lg border p-3 transition-colors hover:bg-muted/50"
                            >
                                <div className="flex items-center gap-3">
                                    <FileText className="h-4 w-4 text-primary" />
                                    <div>
                                        <div className="text-sm font-medium">Catalog & Filters</div>
                                        <div className="text-xs text-muted-foreground">Browse published recipes</div>
                                    </div>
                                </div>
                                <ArrowUpRight className="h-4 w-4 text-muted-foreground" />
                            </Link>
                        </div>
                    </section>
                </div>
            </div>
        </AdminLayout>
    );
}