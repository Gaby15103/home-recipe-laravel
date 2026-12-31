import { useEffect, useMemo, useState } from 'react';
import { Link, router, usePage } from '@inertiajs/react';
import { i18n } from '@lingui/core';
import {
    ChevronLeft,
    ChevronRight,
    ExternalLink,
    Image as ImageIcon,
    Languages as LanguagesIcon,
    Loader2,
    ScanLine,
    Timer,
    Users,
} from 'lucide-react';
import AdminLayout from '@/layouts/AdminLayout';
import type { BreadcrumbItem, NavItem } from '@/types/NavItem';
import { CreateConfirmModal } from '@/components/recipe/createComfirmModal';
import { IngredientsEditor } from '@/components/recipe/editor/IngredientsEditor';
import { StepsEditor } from '@/components/recipe/editor/StepsEditor';
import { TagsMultiSelect, type TagItem } from '@/components/recipe/forms/TagsMultiSelect';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import { apiJson } from '@/lib/api';
import type { Language, RecipeCreate, Unit } from '@/types/RecipeCreate';
import {buildRecipeFormData} from "@/lib/recipePayload";

export interface RecipeEditorProps {
    mode: 'create' | 'edit';
    context: 'admin' | 'studio';
    submitUrl: string;
    initialRecipe?: Partial<RecipeCreate> & { id?: string | number };
    languages: Language[];
    units: Unit[];
    tags: TagItem[];
    hasTranslation?: boolean;
    translationLocale?: string | null;
}

interface SharedAuthProps {
    auth?: { user?: { id?: string } | null };
    [key: string]: unknown;
}

type EditorTab = 'details' | 'ingredients' | 'steps' | 'publish';

const STEP_TABS: { id: EditorTab; number: string; label: string }[] = [
    { id: 'details', number: '01', label: 'Details' },
    { id: 'ingredients', number: '02', label: 'Ingredients' },
    { id: 'steps', number: '03', label: 'Steps' },
    { id: 'publish', number: '04', label: 'Publish' },
];

export function RecipeEditor({
                                 mode,
                                 context,
                                 submitUrl,
                                 initialRecipe,
                                 languages = [],
                                 units = [],
                                 tags = [],
                                 hasTranslation = false,
                                 translationLocale = null,
                             }: RecipeEditorProps) {
    const { props } = usePage<SharedAuthProps>();
    const isStudio = context === 'studio';
    const isEdit = mode === 'edit';

    const defaultLang =
        initialRecipe?.primary_language ??
        languages.find((l) => l.is_default)?.code ??
        languages[0]?.code ??
        'FR';

    const [recipe, setRecipe] = useState<RecipeCreate>(() => ({
        title: initialRecipe?.title ?? '',
        description: initialRecipe?.description ?? '',
        image_url: initialRecipe?.image_url ?? null,
        primary_language: defaultLang,
        servings: initialRecipe?.servings ?? 1,
        prep_time_minutes: initialRecipe?.prep_time_minutes ?? 0,
        cook_time_minutes: initialRecipe?.cook_time_minutes ?? 0,
        author: initialRecipe?.author ?? null,
        author_id: initialRecipe?.author_id ?? null,
        is_private: initialRecipe?.is_private ?? false,
        tags: initialRecipe?.tags ?? [],
        ingredient_groups: initialRecipe?.ingredient_groups ?? [],
        step_groups: initialRecipe?.step_groups ?? [],
    }));

    const [activeTab, setActiveTab] = useState<EditorTab>('details');
    const [submitting, setSubmitting] = useState(false);
    const [translating, setTranslating] = useState(false);
    const [translationStatus, setTranslationStatus] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [confirmOpen, setConfirmOpen] = useState(false);

    const activeIndex = STEP_TABS.findIndex((t) => t.id === activeTab);
    const ingredientCount = recipe.ingredient_groups.reduce(
        (sum, group) => sum + (group.ingredients?.length ?? 0),
        0,
    );
    const stepCount = recipe.step_groups.reduce(
        (sum, group) => sum + (group.steps?.length ?? 0),
        0,
    );

    const mainImagePreview = useMemo(() => {
        if (!recipe.image_url) return null;
        if (recipe.image_url instanceof File) {
            return URL.createObjectURL(recipe.image_url);
        }
        if (typeof recipe.image_url === 'string') {
            return resolveStorageUrl(recipe.image_url);
        }
        return null;
    }, [recipe.image_url]);

    useEffect(() => {
        return () => {
            if (mainImagePreview?.startsWith('blob:')) URL.revokeObjectURL(mainImagePreview);
        };
    }, [mainImagePreview]);

    const targetTranslationCode =
        recipe.primary_language.toUpperCase() === 'FR' ? 'EN' : 'FR';

    function goPrev() {
        if (activeIndex > 0) setActiveTab(STEP_TABS[activeIndex - 1].id);
    }

    function goNext() {
        if (activeIndex < STEP_TABS.length - 1) setActiveTab(STEP_TABS[activeIndex + 1].id);
    }

    function submitRecipe(options?: { autoTranslate: boolean; targetLocales: string[] }) {
        setSubmitting(true);
        setError(null);

        const resolvedAuthorId = isStudio ? (props.auth?.user?.id ?? null) : recipe.author_id;
        const formData = buildRecipeFormData(recipe, resolvedAuthorId, options);

        if (isEdit) {
            formData.append('_method', 'PUT');
            router.post(submitUrl, formData, {
                forceFormData: true,
                onError: () => setError(i18n._('Failed to save recipe.')),
                onFinish: () => {
                    setSubmitting(false);
                    setConfirmOpen(false);
                },
            });
        } else {
            router.post(submitUrl, formData, {
                forceFormData: true,
                onError: () => setError(i18n._('Failed to save recipe.')),
                onFinish: () => {
                    setSubmitting(false);
                    setConfirmOpen(false);
                },
            });
        }
    }

    async function handleGenerateTranslation() {
        if (!initialRecipe?.id) return;
        setTranslating(true);
        setTranslationStatus(null);
        setError(null);
        try {
            await apiJson(`/api/recipe/${initialRecipe.id}/translate`, 'POST', {
                target_locale: targetTranslationCode.toLowerCase(),
            });
            setTranslationStatus(
                i18n._('Translation draft generated ({locale}). Review before publishing.', {
                    locale: targetTranslationCode,
                }),
            );
        } catch (e) {
            setError((e as Error).message || i18n._('Failed to generate translation.'));
        } finally {
            setTranslating(false);
        }
    }

    const breadcrumbs: BreadcrumbItem[] = isStudio
        ? [
            { title: i18n._('Studio'), href: '/studio' },
            { title: isEdit ? i18n._('Edit') : i18n._('New Recipe') },
        ]
        : [
            { title: i18n._('Admin'), href: '/admin' },
            { title: i18n._('Recipes'), href: '/admin/recipe' },
            { title: isEdit ? i18n._('Edit') : i18n._('New Recipe') },
        ];

    function resolveStorageUrl(value: string): string {
        if (value.startsWith('http') || value.startsWith('/') || value.startsWith('blob:')) {
            return value;
        }
        return `/storage/${value}`;
    }

    return (
        <AdminLayout breadcrumbs={breadcrumbs}>
            <div className="space-y-6">
                {/* Editor Header */}
                <div className="flex flex-col gap-4 border-b pb-5 sm:flex-row sm:items-end sm:justify-between">
                    <div>
                        <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                            {isEdit
                                ? recipe.is_private
                                    ? i18n._('Edit / Draft')
                                    : i18n._('Edit / Published Recipe')
                                : i18n._('New Recipe')}
                        </p>
                        <h1 className="font-serif text-3xl font-semibold tracking-tight">
                            {recipe.title.trim() || i18n._('Untitled Recipe')}
                        </h1>
                        <p className="mt-1 text-sm text-muted-foreground">
                            {i18n._('Changes remain private until you save or publish.')}
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                        {isEdit && initialRecipe?.id && (
                            <Button
                                variant="outline"
                                render={<Link href={`/recipe/${initialRecipe.id}`} />}
                            >
                                <ExternalLink className="mr-1.5 h-4 w-4" />
                                {i18n._('Preview')}
                            </Button>
                        )}
                        <Button
                            type="button"
                            disabled={submitting}
                            onClick={() => (isEdit ? submitRecipe() : setConfirmOpen(true))}
                        >
                            {submitting && <Loader2 className="mr-1.5 h-4 w-4 animate-spin" />}
                            {isEdit ? i18n._('Save changes') : i18n._('Create recipe')}
                        </Button>
                    </div>
                </div>

                {/* Working Stepped Tabs */}
                <div
                    role="tablist"
                    aria-label={i18n._('Recipe editor steps')}
                    className="grid grid-cols-2 gap-2 sm:grid-cols-4"
                >
                    {STEP_TABS.map((step) => {
                        const active = activeTab === step.id;
                        return (
                            <button
                                key={step.id}
                                type="button"
                                role="tab"
                                aria-selected={active}
                                onClick={() => setActiveTab(step.id)}
                                className={`flex items-center justify-between rounded-xl border px-3.5 py-2.5 text-left text-sm transition-colors ${
                                    active
                                        ? 'border-[var(--accent)] bg-[var(--accent-soft)] font-semibold text-[var(--accent)]'
                                        : 'border-border bg-card text-muted-foreground hover:bg-muted/40'
                                }`}
                            >
                                <span className="flex items-center gap-2">
                                    <span className="font-mono text-xs opacity-75">
                                        {step.number}
                                    </span>
                                    <span>{i18n._(step.label)}</span>
                                </span>
                                {step.id === 'ingredients' && ingredientCount > 0 && (
                                    <span className="rounded-full bg-background/80 px-2 py-0.5 text-xs tabular-nums">
                                        {ingredientCount}
                                    </span>
                                )}
                                {step.id === 'steps' && stepCount > 0 && (
                                    <span className="rounded-full bg-background/80 px-2 py-0.5 text-xs tabular-nums">
                                        {stepCount}
                                    </span>
                                )}
                            </button>
                        );
                    })}
                </div>

                {error && (
                    <div className="rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
                        {error}
                    </div>
                )}

                {translationStatus && (
                    <div className="rounded-xl border border-[var(--accent)]/40 bg-[var(--accent-soft)] px-4 py-3 text-sm text-[var(--accent)]">
                        {translationStatus}
                    </div>
                )}

                {/* Main Split Layout: Active Tab Panel + Persistent Right Rail */}
                <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_20rem]">
                    <div className="min-w-0 space-y-4">
                        {/* TAB 01: Details */}
                        {activeTab === 'details' && (
                            <Card>
                                <CardHeader>
                                    <CardTitle className="text-base">
                                        {i18n._('Basic Details')}
                                    </CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-[minmax(0,1fr)_7rem]">
                                        <div className="space-y-1.5">
                                            <Label>{i18n._('Recipe title')}</Label>
                                            <Input
                                                value={recipe.title}
                                                onChange={(e) =>
                                                    setRecipe((prev) => ({
                                                        ...prev,
                                                        title: e.target.value,
                                                    }))
                                                }
                                                placeholder={i18n._('e.g. Gelatinous Raspberry Layer')}
                                            />
                                        </div>
                                        <div className="space-y-1.5">
                                            <Label className="flex items-center gap-1">
                                                <Users className="h-3.5 w-3.5" />
                                                {i18n._('Servings')}
                                            </Label>
                                            <Input
                                                type="number"
                                                min={1}
                                                value={recipe.servings}
                                                onChange={(e) =>
                                                    setRecipe((prev) => ({
                                                        ...prev,
                                                        servings: Number(e.target.value) || 1,
                                                    }))
                                                }
                                            />
                                        </div>
                                    </div>

                                    <div className="space-y-1.5">
                                        <Label>{i18n._('Short intro (optional)')}</Label>
                                        <Textarea
                                            value={recipe.description}
                                            onChange={(e) =>
                                                setRecipe((prev) => ({
                                                    ...prev,
                                                    description: e.target.value,
                                                }))
                                            }
                                            placeholder={i18n._('Short description or context...')}
                                            className="min-h-24"
                                        />
                                    </div>

                                    <div className="grid grid-cols-2 gap-4 sm:max-w-sm">
                                        <div className="space-y-1.5">
                                            <Label className="flex items-center gap-1.5">
                                                <Timer className="h-3.5 w-3.5" />
                                                {i18n._('Prep (min)')}
                                            </Label>
                                            <Input
                                                type="number"
                                                min={0}
                                                value={recipe.prep_time_minutes}
                                                onChange={(e) =>
                                                    setRecipe((prev) => ({
                                                        ...prev,
                                                        prep_time_minutes:
                                                            Number(e.target.value) || 0,
                                                    }))
                                                }
                                            />
                                        </div>
                                        <div className="space-y-1.5">
                                            <Label className="flex items-center gap-1.5">
                                                <Timer className="h-3.5 w-3.5" />
                                                {i18n._('Cook (min)')}
                                            </Label>
                                            <Input
                                                type="number"
                                                min={0}
                                                value={recipe.cook_time_minutes}
                                                onChange={(e) =>
                                                    setRecipe((prev) => ({
                                                        ...prev,
                                                        cook_time_minutes:
                                                            Number(e.target.value) || 0,
                                                    }))
                                                }
                                            />
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        )}

                        {/* TAB 02: Ingredients */}
                        {activeTab === 'ingredients' && (
                            <Card>
                                <CardHeader>
                                    <CardTitle className="text-base">
                                        {i18n._('Ingredients')}
                                    </CardTitle>
                                    <p className="text-xs text-muted-foreground">
                                        {i18n._('Select ingredients and units from the catalog.')}
                                    </p>
                                </CardHeader>
                                <CardContent>
                                    <IngredientsEditor
                                        value={recipe.ingredient_groups}
                                        onChange={(next) =>
                                            setRecipe((prev) => ({
                                                ...prev,
                                                ingredient_groups: next,
                                            }))
                                        }
                                        units={units}
                                    />
                                </CardContent>
                            </Card>
                        )}

                        {/* TAB 03: Steps */}
                        {activeTab === 'steps' && (
                            <Card>
                                <CardHeader>
                                    <CardTitle className="text-base">
                                        {i18n._('Preparation Steps')}
                                    </CardTitle>
                                    <p className="text-xs text-muted-foreground">
                                        {i18n._('Add clear step-by-step instructions and optional photos.')}
                                    </p>
                                </CardHeader>
                                <CardContent>
                                    <StepsEditor
                                        value={recipe.step_groups}
                                        onChange={(next) =>
                                            setRecipe((prev) => ({
                                                ...prev,
                                                step_groups: next,
                                            }))
                                        }
                                    />
                                </CardContent>
                            </Card>
                        )}

                        {/* TAB 04: Publish & Review */}
                        {activeTab === 'publish' && (
                            <Card>
                                <CardHeader>
                                    <CardTitle className="text-base">
                                        {i18n._('Review & Publish')}
                                    </CardTitle>
                                    <p className="text-xs text-muted-foreground">
                                        {i18n._('Double-check your recipe summary before saving.')}
                                    </p>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                                        <div className="rounded-xl border bg-muted/20 p-4">
                                            <p className="text-xs text-muted-foreground">
                                                {i18n._('Ingredients')}
                                            </p>
                                            <p className="mt-1 text-2xl font-semibold tabular-nums">
                                                {ingredientCount}
                                            </p>
                                        </div>
                                        <div className="rounded-xl border bg-muted/20 p-4">
                                            <p className="text-xs text-muted-foreground">
                                                {i18n._('Steps')}
                                            </p>
                                            <p className="mt-1 text-2xl font-semibold tabular-nums">
                                                {stepCount}
                                            </p>
                                        </div>
                                        <div className="rounded-xl border bg-muted/20 p-4">
                                            <p className="text-xs text-muted-foreground">
                                                {i18n._('Visibility')}
                                            </p>
                                            <p className="mt-1 text-lg font-semibold">
                                                {recipe.is_private
                                                    ? i18n._('Private / Draft')
                                                    : i18n._('Public')}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="rounded-xl border p-4 text-sm space-y-1">
                                        <p className="font-medium">
                                            {recipe.title.trim() || i18n._('Untitled Recipe')}
                                        </p>
                                        <p className="text-xs text-muted-foreground">
                                            {i18n._('{servings} servings · {prep} min prep · {cook} min cook', {
                                                servings: recipe.servings,
                                                prep: recipe.prep_time_minutes,
                                                cook: recipe.cook_time_minutes,
                                            })}
                                        </p>
                                    </div>

                                    <div className="flex justify-end">
                                        <Button
                                            type="button"
                                            disabled={submitting}
                                            onClick={() =>
                                                isEdit ? submitRecipe() : setConfirmOpen(true)
                                            }
                                        >
                                            {submitting && (
                                                <Loader2 className="mr-1.5 h-4 w-4 animate-spin" />
                                            )}
                                            {isEdit
                                                ? i18n._('Save changes')
                                                : i18n._('Create recipe')}
                                        </Button>
                                    </div>
                                </CardContent>
                            </Card>
                        )}

                        {/* Step Prev / Next Bar */}
                        <div className="flex items-center justify-between pt-2">
                            <Button
                                type="button"
                                variant="outline"
                                disabled={activeIndex <= 0}
                                onClick={goPrev}
                            >
                                <ChevronLeft className="mr-1.5 h-4 w-4" />
                                {i18n._('Previous')}
                            </Button>

                            {activeIndex < STEP_TABS.length - 1 ? (
                                <Button type="button" onClick={goNext}>
                                    {i18n._('Next')}
                                    <ChevronRight className="ml-1.5 h-4 w-4" />
                                </Button>
                            ) : (
                                <Button
                                    type="button"
                                    disabled={submitting}
                                    onClick={() =>
                                        isEdit ? submitRecipe() : setConfirmOpen(true)
                                    }
                                >
                                    {submitting && (
                                        <Loader2 className="mr-1.5 h-4 w-4 animate-spin" />
                                    )}
                                    {isEdit
                                        ? i18n._('Save changes')
                                        : i18n._('Create recipe')}
                                </Button>
                            )}
                        </div>
                    </div>

                    {/* Right Rail */}
                    <aside className="h-fit space-y-4 xl:sticky xl:top-6">
                        <Card>
                            <CardHeader className="pb-3">
                                <CardTitle className="text-sm">{i18n._('Cover Photo')}</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-3">
                                <label className="relative flex aspect-video cursor-pointer items-center justify-center overflow-hidden rounded-xl border-2 border-dashed bg-muted/30">
                                    {mainImagePreview ? (
                                        <img
                                            src={mainImagePreview}
                                            alt=""
                                            className="h-full w-full object-cover"
                                        />
                                    ) : (
                                        <div className="flex flex-col items-center gap-1.5 text-muted-foreground">
                                            <ImageIcon className="h-6 w-6" />
                                            <span className="text-xs">{i18n._('Upload photo')}</span>
                                        </div>
                                    )}
                                    <input
                                        type="file"
                                        accept="image/*"
                                        className="hidden"
                                        onChange={(e) => {
                                            const file = e.target.files?.[0] ?? null;
                                            setRecipe((prev) => ({ ...prev, image_url: file }));
                                        }}
                                    />
                                </label>
                                {mainImagePreview && (
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="sm"
                                        className="w-full"
                                        onClick={() =>
                                            setRecipe((prev) => ({ ...prev, image_url: null }))
                                        }
                                    >
                                        {i18n._('Remove photo')}
                                    </Button>
                                )}
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader className="pb-3">
                                <CardTitle className="flex items-center gap-1.5 text-sm">
                                    <LanguagesIcon className="h-4 w-4 text-[var(--accent)]" />
                                    {i18n._('Languages')}
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-3">
                                {isEdit ? (
                                    <>
                                        <p className="text-xs text-muted-foreground">
                                            <span className="font-semibold uppercase text-foreground">
                                                {recipe.primary_language}
                                            </span>{' '}
                                            · {i18n._('original')}
                                        </p>
                                        <p className="text-xs text-muted-foreground">
                                            {hasTranslation
                                                ? i18n._('Translation available ({locale}).', {
                                                    locale:
                                                        translationLocale?.toUpperCase() ??
                                                        targetTranslationCode,
                                                })
                                                : i18n._(
                                                    'The original stays untouched when generating a translation.',
                                                )}
                                        </p>
                                        <Button
                                            type="button"
                                            variant="outline"
                                            size="sm"
                                            disabled={translating}
                                            onClick={handleGenerateTranslation}
                                            className="w-full"
                                        >
                                            {translating && (
                                                <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
                                            )}
                                            {i18n._('Generate {locale} version', {
                                                locale: targetTranslationCode,
                                            })}
                                        </Button>
                                    </>
                                ) : (
                                    <Select
                                        value={recipe.primary_language}
                                        onValueChange={(val) => {
                                            if (!val) return;
                                            setRecipe((prev) => ({
                                                ...prev,
                                                primary_language: val,
                                            }));
                                        }}
                                    >
                                        <SelectTrigger>
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {languages.map((lang) => (
                                                <SelectItem key={lang.code} value={lang.code}>
                                                    {lang.name}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                )}
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader className="pb-3">
                                <CardTitle className="text-sm">{i18n._('Tags')}</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <TagsMultiSelect
                                    value={recipe.tags}
                                    onChange={(next) =>
                                        setRecipe((prev) => ({ ...prev, tags: next }))
                                    }
                                    allTags={tags}
                                />
                            </CardContent>
                        </Card>

                        <Card>
                            <CardContent className="flex items-center justify-between p-4">
                                <div>
                                    <Label className="text-sm font-semibold">
                                        {recipe.is_private
                                            ? i18n._('Private / Draft')
                                            : i18n._('Public')}
                                    </Label>
                                    <p className="text-xs text-muted-foreground">
                                        {recipe.is_private
                                            ? i18n._('Only visible to you and admins.')
                                            : i18n._('Visible on the public site.')}
                                    </p>
                                </div>
                                <Switch
                                    checked={!recipe.is_private}
                                    onCheckedChange={(isPublic) =>
                                        setRecipe((prev) => ({ ...prev, is_private: !isPublic }))
                                    }
                                />
                            </CardContent>
                        </Card>

                        {!isEdit && (
                            <Button
                                variant="ghost"
                                size="sm"
                                className="w-full justify-center gap-2 text-muted-foreground"
                                render={ <Link href="/admin/recipe/ocr" />}
                            >
                                <ScanLine className="h-4 w-4" />
                                {i18n._('Import from photo (OCR)')}
                            </Button>
                        )}
                    </aside>
                </div>

                {!isEdit && (
                    <CreateConfirmModal
                        open={confirmOpen}
                        onOpenChange={setConfirmOpen}
                        primaryLanguage={recipe.primary_language}
                        availableLanguages={languages}
                        submitting={submitting}
                        onConfirm={(opts) => submitRecipe(opts)}
                    />
                )}
            </div>
        </AdminLayout>
    );
}