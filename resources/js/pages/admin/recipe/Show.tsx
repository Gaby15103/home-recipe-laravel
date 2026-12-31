import { useState } from 'react';
import { Link, router } from '@inertiajs/react';
import { i18n } from '@lingui/core';
import {
    ArrowLeft,
    CheckCircle2,
    Clock,
    ExternalLink,
    Pencil,
    Trash2,
    Users,
} from 'lucide-react';
import AdminLayout from '@/layouts/AdminLayout';
import type { BreadcrumbItem } from '@/types/NavItem';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';

export interface AdminIngredientRow {
    id: string;
    name: string;
    quantity: string | number | null;
    note: string | null;
    position: number;
    unit_symbol?: string | null;
    unit_id?: string | null;
}

export interface AdminIngredientGroup {
    id: string;
    title: string;
    position: number;
    ingredients: AdminIngredientRow[];
}

export interface AdminStepRow {
    id: string;
    position: number;
    instruction: string;
    duration_minutes: number | null;
    image_url: string | null;
}

export interface AdminStepGroup {
    id: string;
    title: string;
    position: number;
    steps: AdminStepRow[];
}

export interface AdminRecipeDetail {
    id: string;
    source_locale: string;
    title: string;
    description: string | null;
    image_url: string | null;
    servings: number;
    prep_time_minutes: number;
    cook_time_minutes: number;
    author: string | null;
    author_id: string | null;
    is_private: boolean;
    created_at: string;
    updated_at: string;
    tags: { id: string; name: string }[];
    translations: string[];
    ingredient_groups: AdminIngredientGroup[];
    step_groups: AdminStepGroup[];
}

interface Props {
    recipe: AdminRecipeDetail;
    flash?: { status?: string | null };
}

export default function AdminRecipeShow({ recipe, flash }: Props) {
    console.log(recipe);
    const [deleteOpen, setDeleteOpen] = useState(false);
    const [deleting, setDeleting] = useState(false);

    const ingredientGroups = recipe.ingredient_groups ?? [];
    const stepGroups = recipe.step_groups ?? [];
    const tags = recipe.tags ?? [];
    const availableLocales = recipe.translations ?? [];

    const ingredientCount = ingredientGroups.reduce(
        (sum, g) => sum + (g.ingredients?.length ?? 0),
        0,
    );
    const stepCount = stepGroups.reduce(
        (sum, g) => sum + (g.steps?.length ?? 0),
        0,
    );
    const missingUnitCount = ingredientGroups.reduce(
        (sum, g) => sum + (g.ingredients ?? []).filter((i) => !i.unit_id).length,
        0,
    );

    const breadcrumbs: BreadcrumbItem[] = [
        { title: i18n._('Admin'), href: '/admin' },
        { title: i18n._('Recettes'), href: '/admin/recipe' },
        { title: recipe.title },
    ];

    function handleDelete() {
        setDeleting(true);
        router.delete(`/admin/recipe/${recipe.id}`, {
            onFinish: () => {
                setDeleting(false);
                setDeleteOpen(false);
            },
        });
    }

    const coverSrc = recipe.image_url
        ? recipe.image_url.startsWith('http') || recipe.image_url.startsWith('/')
            ? recipe.image_url
            : `/storage/${recipe.image_url}`
        : null;

    return (
        <AdminLayout breadcrumbs={breadcrumbs}>
            <div className="space-y-6">
                {flash?.status && (
                    <div className="flex items-center gap-2 rounded-xl border border-[var(--accent)]/40 bg-[var(--accent-soft)] px-4 py-3 text-sm text-[var(--accent)]">
                        <CheckCircle2 className="h-4 w-4 shrink-0" />
                        <span>{flash.status}</span>
                    </div>
                )}

                {/* Header */}
                <div className="flex flex-col gap-4 border-b pb-5 sm:flex-row sm:items-start sm:justify-between">
                    <div className="space-y-1.5">
                        <Link
                            href="/admin/recipe"
                            className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground"
                        >
                            <ArrowLeft className="h-3.5 w-3.5" />
                            {i18n._('Retour au catalogue')}
                        </Link>
                        <div className="flex flex-wrap items-center gap-2.5">
                            <h1 className="font-serif text-3xl font-semibold tracking-tight">
                                {recipe.title}
                            </h1>
                            <Badge variant={recipe.is_private ? 'secondary' : 'default'}>
                                {recipe.is_private ? i18n._('Brouillon') : i18n._('Publiée')}
                            </Badge>
                            <Badge variant="outline" className="uppercase">
                                {recipe.source_locale}
                            </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground">
                            {recipe.author ?? i18n._('Auteur inconnu')} ·{' '}
                            {i18n._('Modifiée le {date}', { date: recipe.updated_at })}
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                        <Button render={<Link href={`/admin/recipe/${recipe.id}/edit`} />}>
                            <Pencil className="mr-1.5 h-4 w-4" />
                            {i18n._('Modifier la recette')}
                        </Button>
                        <Button
                            variant="outline"
                            render={
                                <a
                                    href={`/recipe/${recipe.id}`}
                                    target="_blank"
                                    rel="noreferrer"
                                />
                            }
                        >
                            <ExternalLink className="mr-1.5 h-4 w-4" />
                            {i18n._('Voir la page publique')}
                        </Button>
                        <Button variant="destructive" onClick={() => setDeleteOpen(true)}>
                            <Trash2 className="mr-1.5 h-4 w-4" />
                            {i18n._('Supprimer')}
                        </Button>
                    </div>
                </div>

                {/* Main + Inspector Rail */}
                <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_20rem]">
                    <div className="min-w-0 space-y-6">
                        {recipe.description && (
                            <Card>
                                <CardHeader className="pb-2">
                                    <CardTitle className="text-sm">{i18n._('Description')}</CardTitle>
                                </CardHeader>
                                <CardContent className="text-sm text-muted-foreground">
                                    {recipe.description}
                                </CardContent>
                            </Card>
                        )}

                        {/* Ingredient Groups */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="text-base">
                                    {i18n._('Groupes d’ingrédients')} ({ingredientCount})
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                {recipe.ingredient_groups.length === 0 ? (
                                    <p className="text-sm text-muted-foreground">
                                        {i18n._('Aucun ingrédient.')}
                                    </p>
                                ) : (
                                    recipe.ingredient_groups.map((group) => (
                                        <div key={group.id} className="rounded-xl border p-4">
                                            <div className="mb-2 flex items-center justify-between">
                                                <h3 className="text-sm font-semibold">
                                                    {group.title || i18n._('Groupe sans titre')}
                                                </h3>
                                                <span className="font-mono text-xs text-muted-foreground">
                                                    #{group.position}
                                                </span>
                                            </div>
                                            <ul className="divide-y text-sm">
                                                {group.ingredients.map((ing) => (
                                                    <li
                                                        key={ing.id}
                                                        className="flex items-baseline justify-between gap-3 py-2"
                                                    >
                                                        <div>
                                                            <span className="font-mono font-medium">
                                                                {ing.quantity ?? '—'}
                                                            </span>{' '}
                                                            <span className="text-muted-foreground">
                                                                {ing.unit_symbol ?? ''}
                                                            </span>{' '}
                                                            <span>{ing.name}</span>
                                                            {ing.note && (
                                                                <span className="ml-2 text-xs italic text-muted-foreground">
                                                                    ({ing.note})
                                                                </span>
                                                            )}
                                                        </div>
                                                        {!ing.unit_id && (
                                                            <Badge variant="destructive">
                                                                {i18n._('Unité manquante')}
                                                            </Badge>
                                                        )}
                                                    </li>
                                                ))}
                                            </ul>
                                        </div>
                                    ))
                                )}
                            </CardContent>
                        </Card>

                        {/* Step Groups */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="text-base">
                                    {i18n._('Groupes d’étapes')} ({stepCount})
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                {recipe.step_groups.length === 0 ? (
                                    <p className="text-sm text-muted-foreground">
                                        {i18n._('Aucune étape.')}
                                    </p>
                                ) : (
                                    recipe.step_groups.map((group) => (
                                        <div key={group.id} className="rounded-xl border p-4">
                                            <div className="mb-3 flex items-center justify-between">
                                                <h3 className="text-sm font-semibold">
                                                    {group.title || i18n._('Groupe sans titre')}
                                                </h3>
                                                <span className="font-mono text-xs text-muted-foreground">
                                                    #{group.position}
                                                </span>
                                            </div>
                                            <ol className="space-y-3">
                                                {group.steps.map((step, idx) => (
                                                    <li
                                                        key={step.id}
                                                        className="flex gap-3 rounded-lg bg-muted/20 p-3 text-sm"
                                                    >
                                                        <span className="font-mono font-bold text-muted-foreground">
                                                            {idx + 1}.
                                                        </span>
                                                        <div className="min-w-0 flex-1 space-y-1.5">
                                                            <p>{step.instruction}</p>
                                                            <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                                                                {step.duration_minutes != null && (
                                                                    <span>
                                                                        {step.duration_minutes} min
                                                                    </span>
                                                                )}
                                                                {step.image_url && (
                                                                    <span className="truncate">
                                                                        {step.image_url}
                                                                    </span>
                                                                )}
                                                            </div>
                                                        </div>
                                                    </li>
                                                ))}
                                            </ol>
                                        </div>
                                    ))
                                )}
                            </CardContent>
                        </Card>
                    </div>

                    {/* Right Rail: Metadata & Audit */}
                    <aside className="h-fit space-y-4 xl:sticky xl:top-6">
                        {recipe.image_url && (
                            <Card className="overflow-hidden">
                                <img
                                    src={coverSrc!}
                                    alt={recipe.title}
                                    className="aspect-video w-full object-cover"
                                />
                            </Card>
                        )}

                        <Card>
                            <CardHeader className="pb-2">
                                <CardTitle className="text-sm">{i18n._('Métadonnées')}</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-2.5 text-sm">
                                <div className="flex justify-between">
                                    <span className="flex items-center gap-1.5 text-muted-foreground">
                                        <Users className="h-3.5 w-3.5" />
                                        {i18n._('Portions')}
                                    </span>
                                    <span className="font-mono">{recipe.servings}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="flex items-center gap-1.5 text-muted-foreground">
                                        <Clock className="h-3.5 w-3.5" />
                                        {i18n._('Préparation / Cuisson')}
                                    </span>
                                    <span className="font-mono">
                                        {recipe.prep_time_minutes}m / {recipe.cook_time_minutes}m
                                    </span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-muted-foreground">{i18n._('Langues')}</span>
                                    <span className="font-mono uppercase">
                                        {recipe.source_locale}
                                    </span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-muted-foreground">
                                        {i18n._('Unités manquantes')}
                                    </span>
                                    <span
                                        className={
                                            missingUnitCount > 0
                                                ? 'font-mono font-semibold text-destructive'
                                                : 'font-mono'
                                        }
                                    >
                                        {missingUnitCount}
                                    </span>
                                </div>
                                <div className="pt-2">
                                    <p className="mb-1.5 text-xs text-muted-foreground">
                                        {i18n._('Étiquettes')}
                                    </p>
                                    <div className="flex flex-wrap gap-1.5">
                                        {recipe.tags.length > 0 ? (
                                            recipe.tags.map((t) => (
                                                <Badge key={t.id} variant="secondary">
                                                    {t.name}
                                                </Badge>
                                            ))
                                        ) : (
                                            <span className="text-xs text-muted-foreground">
                                                {i18n._('Aucune')}
                                            </span>
                                        )}
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </aside>
                </div>

                {/* Delete Confirmation */}
                <Dialog open={deleteOpen} onOpenChange={setDeleteOpen}>
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>{i18n._('Supprimer cette recette ?')}</DialogTitle>
                            <DialogDescription>
                                {i18n._(
                                    '« {title} » sera supprimée définitivement avec ses groupes et étapes.',
                                    { title: recipe.title },
                                )}
                            </DialogDescription>
                        </DialogHeader>
                        <DialogFooter>
                            <Button
                                variant="outline"
                                disabled={deleting}
                                onClick={() => setDeleteOpen(false)}
                            >
                                {i18n._('Annuler')}
                            </Button>
                            <Button
                                variant="destructive"
                                disabled={deleting}
                                onClick={handleDelete}
                            >
                                {deleting ? i18n._('Suppression...') : i18n._('Confirmer')}
                            </Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>
            </div>
        </AdminLayout>
    );
}