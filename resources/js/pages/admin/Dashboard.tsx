import { Link } from '@inertiajs/react';
import { i18n } from '@lingui/core';
import {
    ArrowUpRight,
    BookOpen,
    ChefHat,
    FileText,
    MessageSquareWarning,
    ScanLine,
    Users,
} from 'lucide-react';
import type { BreadcrumbItem, NavItem } from '@/types/NavItem';
import { Button } from '@/components/ui/button';
import type { RecipeView } from '@/types/Recipe';
import AdminLayout from "@/layouts/AdminLayout";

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

    const breadcrumbs: BreadcrumbItem[] = [
        { title: i18n._('Admin'), href: '/admin' },
        { title: i18n._('Overview') },
    ];

    const kpis = [
        {
            label: i18n._('All recipes'),
            value: safeStats.total_recipes,
            hint: i18n._('{publicCount} public · {privateCount} private', {
                publicCount: safeStats.public_recipes,
                privateCount: safeStats.private_recipes,
            }),
            icon: BookOpen,
        },
        {
            label: i18n._('Users'),
            value: safeStats.total_users,
            hint: i18n._('Active accounts'),
            icon: Users,
        },
        {
            label: i18n._('Moderation'),
            value: safeStats.pending_reviews ?? 0,
            hint: i18n._('Comments to review'),
            icon: MessageSquareWarning,
        },
    ];

    return (
        <AdminLayout breadcrumbs={breadcrumbs}>
            <div className="space-y-6">
                <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                        {i18n._('Administration / Overview')}
                    </p>
                    <h1 className="font-serif text-3xl font-semibold tracking-tight">
                        {i18n._('Overview')}
                    </h1>
                    <p className="mt-1 text-sm text-muted-foreground">
                        {i18n._('Manage catalog health, users, comments, and site-wide defaults.')}
                    </p>
                </div>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                    {kpis.map((item) => {
                        const Icon = item.icon;
                        return (
                            <div
                                key={item.label}
                                className="rounded-2xl border bg-card p-5"
                            >
                                <div className="flex items-center justify-between text-muted-foreground">
                                    <span className="text-xs font-medium">{item.label}</span>
                                    <Icon className="h-4 w-4" />
                                </div>
                                <div className="mt-2 text-3xl font-semibold tabular-nums">
                                    {item.value}
                                </div>
                                <p className="mt-1 text-xs text-muted-foreground">{item.hint}</p>
                            </div>
                        );
                    })}
                </div>

                <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_21rem]">
                    <section className="rounded-2xl border bg-card p-5">
                        <div className="mb-4 flex items-center justify-between border-b pb-3">
                            <div>
                                <h2 className="text-base font-semibold">{i18n._('Recent recipes')}</h2>
                                <p className="text-xs text-muted-foreground">
                                    {can_view_all_scopes
                                        ? i18n._('Cross-user entries enabled')
                                        : i18n._('Accessible entries')}
                                </p>
                            </div>
                            <Link
                                href="/admin/recipe"
                                className="inline-flex items-center gap-1 text-xs font-medium text-[var(--accent)] hover:underline"
                            >
                                {i18n._('Manage catalog')} <ArrowUpRight className="h-3.5 w-3.5" />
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
                                                className="truncate text-sm font-medium hover:text-[var(--accent)]"
                                            >
                                                {recipe.title}
                                            </Link>
                                            <p className="text-xs text-muted-foreground">
                                                {recipe.author ?? i18n._('Unknown author')} ·{' '}
                                                {recipe.source_locale.toUpperCase()}
                                                {recipe.is_private ? ` · ${i18n._('Private')}` : ''}
                                            </p>
                                        </div>
                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            render={<Link href={`/recipe/${recipe.id}/edit`} />}
                                        >
                                            {i18n._('Edit')}
                                        </Button>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <p className="py-10 text-center text-sm text-muted-foreground">
                                {i18n._('No recipes recorded yet.')}
                            </p>
                        )}
                    </section>

                    <aside className="space-y-3 rounded-2xl border bg-card p-5 h-fit">
                        <div>
                            <h2 className="text-base font-semibold">{i18n._('Workspaces')}</h2>
                            <p className="text-xs text-muted-foreground">
                                {i18n._('Authoring, OCR, and catalog tools.')}
                            </p>
                        </div>

                        <div className="space-y-2">
                            <Link
                                href="/studio"
                                className="flex items-center justify-between rounded-xl border p-3 transition-colors hover:bg-muted/50"
                            >
                                <div className="flex items-center gap-3">
                                    <ChefHat className="h-4 w-4 text-[var(--accent)]" />
                                    <div>
                                        <div className="text-sm font-medium">{i18n._('Studio')}</div>
                                        <div className="text-xs text-muted-foreground">
                                            {i18n._('Drafts, edits & translations')}
                                        </div>
                                    </div>
                                </div>
                                <ArrowUpRight className="h-4 w-4 text-muted-foreground" />
                            </Link>

                            <Link
                                href="/resources/js/pages/recipe/Ocr"
                                className="flex items-center justify-between rounded-xl border p-3 transition-colors hover:bg-muted/50"
                            >
                                <div className="flex items-center gap-3">
                                    <ScanLine className="h-4 w-4 text-[var(--accent)]" />
                                    <div>
                                        <div className="text-sm font-medium">{i18n._('OCR Import')}</div>
                                        <div className="text-xs text-muted-foreground">
                                            {i18n._('Scan cards & verify units')}
                                        </div>
                                    </div>
                                </div>
                                <ArrowUpRight className="h-4 w-4 text-muted-foreground" />
                            </Link>

                            <Link
                                href="/admin/recipe"
                                className="flex items-center justify-between rounded-xl border p-3 transition-colors hover:bg-muted/50"
                            >
                                <div className="flex items-center gap-3">
                                    <FileText className="h-4 w-4 text-[var(--accent)]" />
                                    <div>
                                        <div className="text-sm font-medium">{i18n._('Recipes Catalog')}</div>
                                        <div className="text-xs text-muted-foreground">
                                            {i18n._('Search, inspect & moderate')}
                                        </div>
                                    </div>
                                </div>
                                <ArrowUpRight className="h-4 w-4 text-muted-foreground" />
                            </Link>
                        </div>
                    </aside>
                </div>
            </div>
        </AdminLayout>
    );
}