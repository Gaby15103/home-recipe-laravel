import { useState } from 'react';
import { Link, router } from '@inertiajs/react';
import { i18n } from '@lingui/core';
import {
    Check,
    ChevronLeft,
    ChevronRight,
    ExternalLink, Eye,
    Pencil,
    Plus,
    Search,
    Trash2,
} from 'lucide-react';
import type { BreadcrumbItem, NavItem } from '@/types/NavItem';
import AdminLayout from '@/layouts/AdminLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import type { RecipeView } from '@/types/Recipe';

export interface CatalogRecipe extends RecipeView {
    updated_at?: string;
    has_translation?: boolean;
    translation_locale?: string | null;
}

export interface CatalogStats {
    total: number;
    published: number;
    drafts: number;
}

export interface PaginatedCatalog {
    data: CatalogRecipe[];
    total: number;
    page: number;
    per_page: number;
}

export interface CatalogFilters {
    search?: string;
    status?: string;
    locale?: string;
    tag?: string;
}

export interface TagOption {
    id: string;
    name: string;
}

export interface AdminRecipeListProps {
    recipes?: PaginatedCatalog;
    stats?: CatalogStats;
    filters?: CatalogFilters;
    tags?: TagOption[];
    locales?: string[];
}

const DEFAULT_STATS: CatalogStats = {
    total: 0,
    published: 0,
    drafts: 0,
};

export default function AdminRecipeListPage({
                                                recipes,
                                                stats = DEFAULT_STATS,
                                                filters = {},
                                                tags = [],
                                                locales = ['fr', 'en'],
                                            }: AdminRecipeListProps) {
    const items = recipes?.data ?? [];
    const total = recipes?.total ?? items.length;
    const page = recipes?.page ?? 1;
    const perPage = recipes?.per_page ?? 10;
    const maxPage = Math.max(1, Math.ceil(total / perPage));

    const [search, setSearch] = useState(filters.search ?? '');
    const [status, setStatus] = useState(filters.status ?? 'all');
    const [locale, setLocale] = useState(filters.locale ?? 'all');
    const [tag, setTag] = useState(filters.tag ?? 'all');
    const [navigating, setNavigating] = useState(false);

    const [selectedId, setSelectedId] = useState<string | number | null>(
        items[0]?.id ?? null,
    );
    const [deleteTarget, setDeleteTarget] = useState<CatalogRecipe | null>(null);
    const [deleting, setDeleting] = useState(false);

    const selectedRecipe =
        items.find((r) => r.id === selectedId) ?? items[0] ?? null;

    const breadcrumbs: BreadcrumbItem[] = [
        { title: i18n._('Admin'), href: '/admin' },
        { title: i18n._('Recipes') },
    ];

    function applyQuery(overrides: Partial<CatalogFilters & { page: number }>) {
        const next = {
            search: overrides.search ?? search,
            status: overrides.status ?? status,
            locale: overrides.locale ?? locale,
            tag: overrides.tag ?? tag,
            page: overrides.page ?? 1,
            per_page: perPage,
        };

        const params: Record<string, string | number> = {
            page: next.page,
            per_page: next.per_page,
        };
        if (next.search.trim()) params.search = next.search.trim();
        if (next.status && next.status !== 'all') params.status = next.status;
        if (next.locale && next.locale !== 'all') params.locale = next.locale;
        if (next.tag && next.tag !== 'all') params.tag = next.tag;

        router.get('/admin/recipe', params, {
            preserveState: true,
            preserveScroll: true,
            onStart: () => setNavigating(true),
            onFinish: () => setNavigating(false),
        });
    }

    function handleSearchSubmit(e: React.FormEvent) {
        e.preventDefault();
        applyQuery({ search, page: 1 });
    }

    function handleConfirmDelete() {
        if (!deleteTarget) return;
        setDeleting(true);
        router.delete(`/admin/recipe/${deleteTarget.id}`, {
            preserveScroll: true,
            onSuccess: () => {
                setDeleteTarget(null);
                if (selectedId === deleteTarget.id) {
                    setSelectedId(null);
                }
            },
            onFinish: () => setDeleting(false),
        });
    }

    const from = total === 0 ? 0 : (page - 1) * perPage + 1;
    const to = Math.min(page * perPage, total);

    return (
        <AdminLayout breadcrumbs={breadcrumbs}>
            <div className="space-y-6">
                {/* Header */}
                <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                    <div>
                        <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                            {i18n._('Administration / Catalog')}
                        </p>
                        <h1 className="font-serif text-3xl font-semibold tracking-tight">
                            {i18n._('Recipes')}
                        </h1>
                        <p className="mt-1 text-sm text-muted-foreground">
                            {i18n._('Manage recipes from all contributors in one place.')}
                        </p>
                    </div>
                    <Button render={<Link href="/admin/recipe/create" />}>
                        <Plus className="mr-1.5 h-4 w-4" />
                        {i18n._('New Recipe')}
                    </Button>
                </div>

                {/* KPI Strip */}
                <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                    <div className="rounded-2xl border bg-card p-5">
                        <p className="text-xs font-medium text-muted-foreground">
                            {i18n._('All recipes')}
                        </p>
                        <p className="mt-2 text-3xl font-semibold tabular-nums">
                            {stats.total}
                        </p>
                        <p className="mt-1 text-xs text-muted-foreground">
                            {i18n._('All contributors')}
                        </p>
                    </div>
                    <div className="rounded-2xl border bg-card p-5">
                        <p className="text-xs font-medium text-muted-foreground">
                            {i18n._('Published')}
                        </p>
                        <p className="mt-2 text-3xl font-semibold tabular-nums">
                            {stats.published}
                        </p>
                        <p className="mt-1 text-xs text-muted-foreground">
                            {i18n._('Visible on the site')}
                        </p>
                    </div>
                    <div className="rounded-2xl border bg-card p-5">
                        <p className="text-xs font-medium text-muted-foreground">
                            {i18n._('Drafts')}
                        </p>
                        <p className="mt-2 text-3xl font-semibold tabular-nums">
                            {stats.drafts}
                        </p>
                        <p className="mt-1 text-xs text-muted-foreground">
                            {i18n._('Not published')}
                        </p>
                    </div>
                </div>

                {/* Search & Filters */}
                <form
                    onSubmit={handleSearchSubmit}
                    className="flex flex-col gap-3 lg:flex-row lg:items-center"
                >
                    <div className="relative flex-1">
                        <Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                        <Input
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder={i18n._('Search a recipe or author...')}
                            className="pl-9"
                        />
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                        <Select
                            value={status}
                            onValueChange={(val) => {
                                const next = val ?? 'all';
                                setStatus(next);
                                applyQuery({ status: next, page: 1 });
                            }}
                        >
                            <SelectTrigger className="w-40">
                                <SelectValue placeholder={i18n._('All statuses')} />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">{i18n._('All statuses')}</SelectItem>
                                <SelectItem value="published">{i18n._('Published')}</SelectItem>
                                <SelectItem value="draft">{i18n._('Draft')}</SelectItem>
                            </SelectContent>
                        </Select>

                        <Select
                            value={locale}
                            onValueChange={(val) => {
                                const next = val ?? 'all';
                                setLocale(next);
                                applyQuery({ locale: next, page: 1 });
                            }}
                        >
                            <SelectTrigger className="w-40">
                                <SelectValue placeholder={i18n._('All languages')} />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">{i18n._('All languages')}</SelectItem>
                                {locales.map((code) => (
                                    <SelectItem key={code} value={code}>
                                        {code.toUpperCase()}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>

                        {tags.length > 0 && (
                            <Select
                                value={tag}
                                onValueChange={(val) => {
                                    const next = val ?? 'all';
                                    setTag(next);
                                    applyQuery({ tag: next, page: 1 });
                                }}
                            >
                                <SelectTrigger className="w-40">
                                    <SelectValue placeholder={i18n._('Tag')} />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">{i18n._('All tags')}</SelectItem>
                                    {tags.map((t) => (
                                        <SelectItem key={t.id} value={t.id}>
                                            {t.name}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        )}
                    </div>
                </form>

                {/* Main Split: Table + Selected Recipe Inspector */}
                <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_20rem]">
                    {/* Table Card */}
                    <div className="min-w-0 rounded-2xl border bg-card">
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm">
                                <thead>
                                <tr className="border-b text-xs text-muted-foreground">
                                    <th className="w-10 px-4 py-3" />
                                    <th className="px-4 py-3 font-medium">
                                        {i18n._('Recipe')}
                                    </th>
                                    <th className="px-4 py-3 font-medium">
                                        {i18n._('Status')}
                                    </th>
                                    <th className="px-4 py-3 font-medium">
                                        {i18n._('Language')}
                                    </th>
                                    <th className="px-4 py-3 font-medium">
                                        {i18n._('Updated')}
                                    </th>
                                </tr>
                                </thead>
                                <tbody className="divide-y">
                                {items.length === 0 ? (
                                    <tr>
                                        <td
                                            colSpan={5}
                                            className="px-4 py-12 text-center text-muted-foreground"
                                        >
                                            {i18n._('No recipes match your filters.')}
                                        </td>
                                    </tr>
                                ) : (
                                    items.map((recipe) => {
                                        const isSelected = selectedRecipe?.id === recipe.id;
                                        return (
                                            <tr
                                                key={recipe.id}
                                                onClick={() => setSelectedId(recipe.id)}
                                                className={`cursor-pointer transition-colors ${
                                                    isSelected
                                                        ? 'bg-[var(--accent-soft)]/50'
                                                        : 'hover:bg-muted/40'
                                                }`}
                                            >
                                                <td className="px-4 py-3.5">
                                                    <div
                                                        className={`flex h-4 w-4 items-center justify-center rounded border ${
                                                            isSelected
                                                                ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-foreground)]'
                                                                : 'border-border'
                                                        }`}
                                                    >
                                                        {isSelected && (
                                                            <Check className="h-3 w-3" />
                                                        )}
                                                    </div>
                                                </td>
                                                <td className="px-4 py-3.5">
                                                    <div className="font-medium">
                                                        {recipe.title}
                                                    </div>
                                                    <div className="text-xs text-muted-foreground">
                                                        {recipe.author ?? i18n._('Unknown author')}
                                                    </div>
                                                </td>
                                                <td className="px-4 py-3.5">
                                                        <span
                                                            className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
                                                                recipe.is_private
                                                                    ? 'bg-muted text-muted-foreground'
                                                                    : 'bg-[var(--accent-soft)] text-[var(--accent)]'
                                                            }`}
                                                        >
                                                            {recipe.is_private
                                                                ? i18n._('Draft')
                                                                : i18n._('Published')}
                                                        </span>
                                                </td>
                                                <td className="px-4 py-3.5 uppercase text-muted-foreground">
                                                    {recipe.source_locale}
                                                </td>
                                                <td className="px-4 py-3.5 text-muted-foreground">
                                                    {recipe.updated_at ?? '—'}
                                                </td>
                                            </tr>
                                        );
                                    })
                                )}
                                </tbody>
                            </table>
                        </div>

                        {/* Pagination Footer */}
                        <div className="flex flex-wrap items-center justify-between gap-3 border-t px-4 py-3 text-xs text-muted-foreground">
                            <span>
                                {i18n._('{from}–{to} of {total} recipes', {
                                    from,
                                    to,
                                    total,
                                })}
                            </span>
                            <div className="flex items-center gap-2">
                                <Button
                                    variant="outline"
                                    size="sm"
                                    disabled={navigating || page <= 1}
                                    onClick={() => applyQuery({ page: page - 1 })}
                                >
                                    <ChevronLeft className="h-4 w-4" />
                                </Button>
                                <span className="rounded-md border px-2.5 py-1 font-medium text-foreground">
                                    {page} / {maxPage}
                                </span>
                                <Button
                                    variant="outline"
                                    size="sm"
                                    disabled={navigating || page >= maxPage}
                                    onClick={() => applyQuery({ page: page + 1 })}
                                >
                                    <ChevronRight className="h-4 w-4" />
                                </Button>
                            </div>
                        </div>
                    </div>

                    {/* Right Inspector Pane */}
                    <aside className="h-fit rounded-2xl border bg-card p-5">
                        <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                            {i18n._('Selected Recipe')}
                        </p>

                        {!selectedRecipe ? (
                            <p className="mt-4 text-sm text-muted-foreground">
                                {i18n._('Select a recipe from the list to inspect actions.')}
                            </p>
                        ) : (
                            <div className="mt-4 space-y-5">
                                <div>
                                    <h2 className="font-serif text-xl font-semibold leading-snug">
                                        {selectedRecipe.title}
                                    </h2>
                                    <p className="mt-1 text-xs text-muted-foreground">
                                        {selectedRecipe.author ?? i18n._('Unknown author')} ·{' '}
                                        {selectedRecipe.is_private
                                            ? i18n._('Draft')
                                            : i18n._('Published')}
                                    </p>
                                </div>

                                <div className="space-y-2 border-y py-4 text-sm">
                                    <div className="flex items-center justify-between">
                                        <span className="text-muted-foreground">
                                            {i18n._('Original')}
                                        </span>
                                        <span className="font-medium uppercase">
                                            {selectedRecipe.source_locale}
                                        </span>
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <span className="text-muted-foreground">
                                            {i18n._('Translation')}
                                        </span>
                                        <span className="font-medium">
                                            {selectedRecipe.has_translation
                                                ? (selectedRecipe.translation_locale?.toUpperCase() ??
                                                    i18n._('Available'))
                                                : i18n._('Not created')}
                                        </span>
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <Button
                                        className="w-full justify-center gap-2"
                                        render={
                                            <Link href={`/admin/recipe/${selectedRecipe.id}`} />
                                        }
                                    >
                                        <Eye className="h-4 w-4" />
                                        {i18n._('Inspect recipe')}
                                    </Button>
                                    <Button
                                        className="w-full justify-center gap-2"
                                        render={
                                            <Link href={`/recipe/${selectedRecipe.id}/edit`} />
                                        }
                                    >
                                        <Pencil className="h-4 w-4" />
                                        {i18n._('Edit recipe')}
                                    </Button>

                                    <Button
                                        variant="outline"
                                        className="w-full justify-center gap-2"
                                        render={<Link href={`/recipe/${selectedRecipe.id}`} />}
                                    >
                                        <ExternalLink className="h-4 w-4" />
                                        {i18n._('View public page')}
                                    </Button>
                                </div>

                                <div className="rounded-xl border border-destructive/30 bg-destructive/5 p-3">
                                    <button
                                        type="button"
                                        onClick={() => setDeleteTarget(selectedRecipe)}
                                        className="flex w-full items-center gap-2 text-left text-sm font-medium text-destructive hover:underline"
                                    >
                                        <Trash2 className="h-4 w-4" />
                                        {i18n._('Delete...')}
                                    </button>
                                    <p className="mt-1 text-xs text-muted-foreground">
                                        {i18n._('A confirmation will be required.')}
                                    </p>
                                </div>
                            </div>
                        )}
                    </aside>
                </div>
            </div>

            {/* Delete Confirmation Dialog */}
            <Dialog
                open={Boolean(deleteTarget)}
                onOpenChange={(open) => {
                    if (!open) setDeleteTarget(null);
                }}
            >
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>{i18n._('Delete recipe?')}</DialogTitle>
                        <DialogDescription>
                            {i18n._(
                                'This will permanently delete "{title}". This action cannot be undone.',
                                { title: deleteTarget?.title ?? '' },
                            )}
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button
                            variant="outline"
                            disabled={deleting}
                            onClick={() => setDeleteTarget(null)}
                        >
                            {i18n._('Cancel')}
                        </Button>
                        <Button
                            variant="destructive"
                            disabled={deleting}
                            onClick={handleConfirmDelete}
                        >
                            {deleting ? i18n._('Deleting...') : i18n._('Delete')}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </AdminLayout>
    );
}