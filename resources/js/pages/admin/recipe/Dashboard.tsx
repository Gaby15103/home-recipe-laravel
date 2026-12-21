import {useState} from 'react';
import {Link, router} from '@inertiajs/react';
import {
    BookOpen,
    ChevronLeft,
    ChevronRight,
    Folder,
    Lock,
    LockOpen,
    Plus,
    Tag,
} from 'lucide-react';
import { i18n } from '@lingui/core';
import AdminLayout, {type BreadcrumbItem} from '@/layouts/AdminLayout';
import {Button} from '@/components/ui/button';
import type {RecipeView} from '@/types/Recipe';

export interface PaginatedRecipes {
    data: RecipeView[];
    total: number;
    page: number;
    per_page: number;
}

export interface AdminDashboardStats {
    total_recipes: number;
    public_recipes: number;
    private_recipes: number;
    total_tags: number;
}

export interface AdminDashboardProps {
    stats?: AdminDashboardStats;
    recipes?: PaginatedRecipes;
    can_view_all_scopes?: boolean;
}

const DEFAULT_STATS: AdminDashboardStats = {
    total_recipes: 0,
    public_recipes: 0,
    private_recipes: 0,
    total_tags: 0,
};

export default function AdminDashboard({
                                           stats = DEFAULT_STATS,
                                           recipes,
                                           can_view_all_scopes = false,
                                       }: AdminDashboardProps) {
    const [navigating, setNavigating] = useState(false);

    const breadcrumbs: BreadcrumbItem[] = [
        {title: i18n._(`Admin`), href: '/admin'},
        {title: i18n._(`Dashboard`)},
    ];

    const safeStats = {...DEFAULT_STATS, ...stats};
    const items = recipes?.data ?? [];
    const total = recipes?.total ?? items.length;
    const page = recipes?.page ?? 1;
    const perPage = recipes?.per_page ?? 10;
    const maxPage = Math.max(1, Math.ceil(total / perPage));

    const statCards = [
        {label: i18n._(`Total Recipes`), value: safeStats.total_recipes, icon: BookOpen},
        {label: i18n._(`Public`), value: safeStats.public_recipes, icon: LockOpen},
        {label: i18n._(`Private`), value: safeStats.private_recipes, icon: Lock},
        {label: i18n._(`Tags`), value: safeStats.total_tags, icon: Tag},
    ];

    function goToPage(nextPage: number) {
        if (nextPage < 1 || nextPage > maxPage || nextPage === page) return;
        router.get(
            '/admin/recipe',
            {page: nextPage, per_page: perPage},
            {
                preserveState: true,
                preserveScroll: true,
                onStart: () => setNavigating(true),
                onFinish: () => setNavigating(false),
            },
        );
    }

    return (
        <AdminLayout breadcrumbs={breadcrumbs}>
            <div className="space-y-8">
                {/* Top Section: Stats + Quick Actions */}
                <div className="grid grid-cols-1 gap-6 xl:grid-cols-4">
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 xl:col-span-3">
                        {statCards.map((stat) => {
                            const Icon = stat.icon;
                            return (
                                <div
                                    key={stat.label}
                                    className="flex items-center gap-4 rounded-xl border bg-card p-4 shadow-sm"
                                >
                                    <div
                                        className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-muted">
                                        <Icon className="h-6 w-6"/>
                                    </div>
                                    <div className="min-w-0">
                                        <p className="text-2xl font-semibold tabular-nums">{stat.value}</p>
                                        <p className="truncate text-sm text-muted-foreground">{stat.label}</p>
                                    </div>
                                </div>
                            );
                        })}
                    </div>

                    <div className="space-y-3">
                        <h3 className="text-sm font-medium text-muted-foreground">{i18n._(`Quick Actions`)}</h3>
                        <div className="flex flex-col gap-2">
                            <Button className="justify-start gap-2" render={<Link href="/admin/recipe/create"/>}>
                                <Plus className="h-4 w-4"/>
                                {i18n._(`Create Recipe`)}
                            </Button>
                            <Button
                                variant="secondary"
                                className="justify-start gap-2"
                                render={<Link href="/admin/categories"/>}
                            >
                                <Folder className="h-4 w-4"/>
                                {i18n._(`Manage Categories`)}
                            </Button>
                            <Button
                                variant="secondary"
                                className="justify-start gap-2"
                                render={<Link href="/admin/tags"/>}
                            >
                                <Tag className="h-4 w-4"/>
                                {i18n._(`Manage Tags`)}
                            </Button>
                        </div>
                    </div>
                </div>

                {/* Recipe Table */}
                <div className="rounded-xl border bg-card p-4 shadow-sm">
                    <div className="mb-4 flex items-center justify-between border-b px-2 pb-3">
                        <h2 className="font-semibold">{i18n._(`Recent Recipes`)}</h2>
                        <Button
                            variant="ghost"
                            size="sm"
                            render={<Link href={can_view_all_scopes ? '/recipe?scope=true' : '/recipe'}/>}
                        >
                            {i18n._(`View all`)}
                        </Button>
                    </div>

                    {items.length === 0 ? (
                        <p className="py-8 text-center text-sm text-muted-foreground">
                            {i18n._(`No recipes found.`)}
                        </p>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm">
                                <thead>
                                <tr className="border-b text-muted-foreground">
                                    <th className="px-3 py-2.5 font-medium">{i18n._(`Recipe`)}</th>
                                    <th className="px-3 py-2.5 font-medium">{i18n._(`Author`)}</th>
                                    <th className="px-3 py-2.5 font-medium">{i18n._(`Locale`)}</th>
                                    <th className="px-3 py-2.5 font-medium">{i18n._(`Visibility`)}</th>
                                    <th className="px-3 py-2.5 text-right font-medium">{i18n._(`Actions`)}</th>
                                </tr>
                                </thead>
                                <tbody className="divide-y">
                                {items.map((recipe) => (
                                    <tr key={recipe.id} className="hover:bg-muted/40">
                                        <td className="px-3 py-3 font-medium">
                                            <Link href={`/recipe/${recipe.id}`} className="hover:text-primary">
                                                {recipe.title}
                                            </Link>
                                        </td>
                                        <td className="px-3 py-3 text-muted-foreground">
                                            {recipe.author ?? '—'}
                                        </td>
                                        <td className="px-3 py-3 uppercase text-muted-foreground">
                                            {recipe.source_locale}
                                        </td>
                                        <td className="px-3 py-3">
                                                <span
                                                    className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${
                                                        recipe.is_private
                                                            ? 'bg-amber-500/15 text-amber-400'
                                                            : 'bg-emerald-500/15 text-emerald-400'
                                                    }`}
                                                >
                                                    {recipe.is_private ? i18n._(`Private`) : i18n._(`Public`)}
                                                </span>
                                        </td>
                                        <td className="px-3 py-3 text-right">
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                render={<Link href={`/recipe/${recipe.id}/edit`}/>}
                                            >
                                                {i18n._(`Edit`)}
                                            </Button>
                                        </td>
                                    </tr>
                                ))}
                                </tbody>
                            </table>
                        </div>
                    )}

                    <div
                        className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t pt-3 text-sm text-muted-foreground">
                        <span>{i18n._(`Page ${page} of ${maxPage} (${total} total)`)}</span>
                        <div className="flex items-center gap-2">
                            <Button
                                variant="outline"
                                size="sm"
                                disabled={navigating || page <= 1}
                                onClick={() => goToPage(page - 1)}
                            >
                                <ChevronLeft className="mr-1 h-4 w-4"/>
                                {i18n._(`Previous`)}
                            </Button>
                            <Button
                                variant="outline"
                                size="sm"
                                disabled={navigating || page >= maxPage}
                                onClick={() => goToPage(page + 1)}
                            >
                                {i18n._(`Next`)}
                                <ChevronRight className="ml-1 h-4 w-4"/>
                            </Button>
                        </div>
                    </div>
                </div>
            </div>
        </AdminLayout>
    );
}