import { useEffect, useMemo, useState } from 'react';
import { router, usePage } from '@inertiajs/react';
import { i18n } from '@lingui/core';
import {
    Image as ImageIcon,
    Loader2,
    Scan,
    Sparkles,
    Timer,
    Upload,
    Users,
} from 'lucide-react';
import AdminLayout, { type BreadcrumbItem } from '@/layouts/AdminLayout';
import { CreateConfirmModal } from '@/components/recipe/createComfirmModal';
import { IngredientsEditor } from '@/components/recipe/editor/IngredientsEditor';
import { StepsEditor } from '@/components/recipe/editor/StepsEditor';
import { TagsMultiSelect, type TagItem } from '@/components/recipe/forms/TagsMultiSelect';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import type { Language, RecipeCreate, Unit } from '@/types/RecipeCreate';

export interface CreateRecipePageProps {
    languages?: Language[];
    units?: Unit[];
    tags?: TagItem[];
    isStudio?: boolean;
    submitUrl?: string;
}

interface SharedAuthProps {
    auth?: { user?: { id?: string } | null };
    [key: string]: unknown;
}

export default function RecipeCreatePage({
                                             languages = [],
                                             units = [],
                                             tags = [],
                                             isStudio = false,
                                             submitUrl = '/admin/recipe',
                                         }: CreateRecipePageProps) {
    const { props } = usePage<SharedAuthProps>();
    const defaultLang =
        languages.find((l) => l.is_default)?.code ?? languages[0]?.code ?? 'fr';

    const [recipe, setRecipe] = useState<RecipeCreate>(() => ({
        title: '',
        description: '',
        image_url: null,
        primary_language: defaultLang,
        servings: 1,
        prep_time_minutes: 0,
        cook_time_minutes: 0,
        author: null,
        author_id: null,
        is_private: false,
        tags: [],
        ingredient_groups: [],
        step_groups: [],
    }));

    const [useGemini, setUseGemini] = useState(false);
    const [loadingOcr, setLoadingOcr] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [jsonText, setJsonText] = useState(() => JSON.stringify(recipe, null, 2));
    const [ocrModalOpen, setOcrModalOpen] = useState(false);
    const [ocrFiles, setOcrFiles] = useState<File[]>([]);
    const [confirmOpen, setConfirmOpen] = useState(false);

    const mainImagePreview = useMemo(() => {
        if (!recipe.image_url) return null;
        return recipe.image_url instanceof File
            ? URL.createObjectURL(recipe.image_url)
            : recipe.image_url;
    }, [recipe.image_url]);

    useEffect(() => {
        return () => {
            if (mainImagePreview?.startsWith('blob:')) URL.revokeObjectURL(mainImagePreview);
        };
    }, [mainImagePreview]);

    function applyJsonImport() {
        try {
            const parsed = JSON.parse(jsonText) as Partial<RecipeCreate>;
            setRecipe((prev) => ({
                ...prev,
                ...parsed,
                title: parsed.title ?? prev.title,
                description: parsed.description ?? prev.description,
                primary_language: parsed.primary_language ?? prev.primary_language,
                ingredient_groups: parsed.ingredient_groups ?? [],
                step_groups: parsed.step_groups ?? [],
                tags: parsed.tags ?? [],
            }));
            setError(null);
        } catch {
            setError(i18n._('Invalid JSON'));
        }
    }

    async function handleImportFiles(files: FileList | null) {
        if (!files || files.length === 0) return;
        const list = Array.from(files);
        setOcrFiles(list);
        setError(null);

        if (!useGemini) {
            setOcrModalOpen(true);
            return;
        }

        setLoadingOcr(true);
        try {
            const formData = new FormData();
            list.forEach((f) => formData.append('files[]', f));
            const res = await fetch('/api/ocr/suggest', { method: 'POST', body: formData });
            if (!res.ok) throw new Error('OCR failed');
            const ocrData = (await res.json()) as Partial<RecipeCreate>;
            setRecipe((prev) => ({
                ...prev,
                ...ocrData,
                title: ocrData.title ?? prev.title,
                description: ocrData.description ?? prev.description,
                ingredient_groups: ocrData.ingredient_groups ?? prev.ingredient_groups,
                step_groups: ocrData.step_groups ?? prev.step_groups,
                tags: ocrData.tags ?? prev.tags,
            }));
        } catch {
            setError(i18n._('Gemini failed to analyze the images.'));
        } finally {
            setLoadingOcr(false);
        }
    }

    function handleConfirmSubmit({
                                     autoTranslate,
                                     targetLocales,
                                 }: {
        autoTranslate: boolean;
        targetLocales: string[];
    }) {
        setSubmitting(true);
        setError(null);

        const payload: RecipeCreate = {
            ...recipe,
            author_id: isStudio ? (props.auth?.user?.id ?? null) : recipe.author_id,
            auto_translate: autoTranslate,
            target_locales: targetLocales,
        };

        router.post(submitUrl, payload as never, {
            forceFormData: true,
            onError: () => setError(i18n._('Failed to save recipe.')),
            onFinish: () => {
                setSubmitting(false);
                setConfirmOpen(false);
            },
        });
    }

    const breadcrumbs: BreadcrumbItem[] = isStudio
        ? [{ title: i18n._('Studio'), href: '/studio' }, { title: i18n._('New Recipe') }]
        : [{ title: i18n._('Admin'), href: '/admin' }, { title: i18n._('New Recipe') }];

    return (
        <AdminLayout breadcrumbs={breadcrumbs}>
            <div className="relative mx-auto flex max-w-7xl flex-col gap-8 xl:flex-row">
                {loadingOcr && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-md">
                        <div className="flex flex-col items-center gap-3 rounded-3xl border bg-card p-10 shadow-2xl">
                            <Loader2 className="h-10 w-10 animate-spin text-primary" />
                            <p className="text-lg font-bold">{i18n._('AI is analyzing...')}</p>
                        </div>
                    </div>
                )}

                <div className="flex-1 space-y-6">
                    <div className="flex flex-col justify-between gap-4 border-b pb-6 md:flex-row md:items-end">
                        <h1 className="text-3xl font-black tracking-tight">{i18n._('Create Recipe')}</h1>
                        <div className="w-full md:w-52">
                            <Label className="mb-1.5 block text-xs uppercase text-muted-foreground">
                                {i18n._('Primary Language')}
                            </Label>
                            <Select
                                value={recipe.primary_language}
                                onValueChange={(val) => {
                                    if (!val) return;
                                    setRecipe((prev) => ({ ...prev, primary_language: val }));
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
                        </div>
                    </div>

                    <Card className="xl:hidden">
                        <CardContent className="space-y-4 p-5">
                            <div className="flex items-center gap-2 text-xs font-bold uppercase">
                                <Sparkles className="h-4 w-4 text-primary" />
                                {i18n._('Magic Import')}
                            </div>
                            <div className="grid grid-cols-2 gap-3">
                                <div className="flex gap-1 rounded-xl border bg-muted/50 p-1">
                                    <Button
                                        type="button"
                                        size="sm"
                                        variant={!useGemini ? 'default' : 'ghost'}
                                        className="flex-1 gap-1"
                                        onClick={() => setUseGemini(false)}
                                    >
                                        <Scan className="h-3.5 w-3.5" />
                                        {i18n._('Classic')}
                                    </Button>
                                    <Button
                                        type="button"
                                        size="sm"
                                        variant={useGemini ? 'default' : 'ghost'}
                                        className="flex-1 gap-1"
                                        onClick={() => setUseGemini(true)}
                                    >
                                        <Sparkles className="h-3.5 w-3.5" />
                                        {i18n._('Gemini')}
                                    </Button>
                                </div>
                                <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-primary px-3 text-xs font-bold uppercase text-primary-foreground">
                                    <Upload className="h-4 w-4" />
                                    {i18n._('Import Photos')}
                                    <input
                                        type="file"
                                        multiple
                                        accept="image/*"
                                        disabled={loadingOcr}
                                        className="hidden"
                                        onChange={(e) => void handleImportFiles(e.target.files)}
                                    />
                                </label>
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle className="text-sm uppercase text-muted-foreground">
                                {i18n._('Import JSON')}
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-3">
                            <Textarea
                                value={jsonText}
                                onChange={(e) => setJsonText(e.target.value)}
                                className="min-h-28 font-mono text-xs"
                            />
                            <div className="flex gap-2">
                                <Button type="button" variant="outline" size="sm" onClick={applyJsonImport}>
                                    {i18n._('Apply JSON')}
                                </Button>
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => setJsonText(JSON.stringify(recipe, null, 2))}
                                >
                                    {i18n._('Sync Current')}
                                </Button>
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle className="text-sm uppercase text-muted-foreground">
                                {i18n._('Basic Info')}
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            <div className="space-y-4">
                                <div className="space-y-2">
                                    <Label>{i18n._('Title')}</Label>
                                    <Input
                                        value={recipe.title}
                                        onChange={(e) =>
                                            setRecipe((prev) => ({ ...prev, title: e.target.value }))
                                        }
                                        placeholder={i18n._('Recipe title')}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label>{i18n._('Description')}</Label>
                                    <Textarea
                                        value={recipe.description}
                                        onChange={(e) =>
                                            setRecipe((prev) => ({
                                                ...prev,
                                                description: e.target.value,
                                            }))
                                        }
                                        placeholder={i18n._('Short description...')}
                                    />
                                </div>
                            </div>

                            <Separator />

                            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                                <label className="relative flex aspect-video cursor-pointer items-center justify-center overflow-hidden rounded-2xl border-2 border-dashed bg-muted/30">
                                    {mainImagePreview ? (
                                        <img
                                            src={mainImagePreview}
                                            alt=""
                                            className="h-full w-full object-cover"
                                        />
                                    ) : (
                                        <div className="flex flex-col items-center gap-2 text-muted-foreground">
                                            <ImageIcon className="h-8 w-8" />
                                            <span className="text-xs">{i18n._('Upload Photo')}</span>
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

                                <div className="flex items-center justify-between rounded-2xl border bg-muted/20 p-5">
                                    <div>
                                        <Label className="text-base font-bold">
                                            {i18n._('Private Recipe')}
                                        </Label>
                                        <p className="text-xs text-muted-foreground">
                                            {i18n._('Only visible to administrators and you.')}
                                        </p>
                                    </div>
                                    <Switch
                                        checked={recipe.is_private}
                                        onCheckedChange={(checked) =>
                                            setRecipe((prev) => ({ ...prev, is_private: checked }))
                                        }
                                    />
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardContent className="grid grid-cols-1 gap-4 p-6 md:grid-cols-3">
                            <div className="space-y-2">
                                <Label className="flex items-center gap-1.5">
                                    <Users className="h-4 w-4" />
                                    {i18n._('Servings')}
                                </Label>
                                <Input
                                    type="number"
                                    value={recipe.servings}
                                    onChange={(e) =>
                                        setRecipe((prev) => ({
                                            ...prev,
                                            servings: Number(e.target.value) || 1,
                                        }))
                                    }
                                />
                            </div>
                            <div className="space-y-2">
                                <Label className="flex items-center gap-1.5">
                                    <Timer className="h-4 w-4" />
                                    {i18n._('Prep (min)')}
                                </Label>
                                <Input
                                    type="number"
                                    value={recipe.prep_time_minutes}
                                    onChange={(e) =>
                                        setRecipe((prev) => ({
                                            ...prev,
                                            prep_time_minutes: Number(e.target.value) || 0,
                                        }))
                                    }
                                />
                            </div>
                            <div className="space-y-2">
                                <Label className="flex items-center gap-1.5">
                                    <Timer className="h-4 w-4" />
                                    {i18n._('Cook (min)')}
                                </Label>
                                <Input
                                    type="number"
                                    value={recipe.cook_time_minutes}
                                    onChange={(e) =>
                                        setRecipe((prev) => ({
                                            ...prev,
                                            cook_time_minutes: Number(e.target.value) || 0,
                                        }))
                                    }
                                />
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle className="text-sm uppercase text-muted-foreground">
                                {i18n._('Tags')}
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <TagsMultiSelect
                                value={recipe.tags}
                                onChange={(next) => setRecipe((prev) => ({ ...prev, tags: next }))}
                                allTags={tags}
                            />
                        </CardContent>
                    </Card>

                    <Card>
                        <CardContent className="space-y-8 p-6">
                            <div>
                                <h2 className="mb-4 text-lg font-bold">{i18n._('Ingredients')}</h2>
                                <IngredientsEditor
                                    value={recipe.ingredient_groups}
                                    onChange={(next) =>
                                        setRecipe((prev) => ({ ...prev, ingredient_groups: next }))
                                    }
                                    units={units}
                                />
                            </div>
                            <Separator />
                            <div>
                                <h2 className="mb-4 text-lg font-bold">
                                    {i18n._('Preparation Steps')}
                                </h2>
                                <StepsEditor
                                    value={recipe.step_groups}
                                    onChange={(next) =>
                                        setRecipe((prev) => ({ ...prev, step_groups: next }))
                                    }
                                />
                            </div>
                        </CardContent>
                    </Card>

                    {error && (
                        <p className="rounded-xl border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">
                            {error}
                        </p>
                    )}

                    <Button
                        type="button"
                        disabled={submitting || loadingOcr}
                        onClick={() => setConfirmOpen(true)}
                        className="h-12 w-full xl:hidden"
                    >
                        {i18n._('Create')}
                    </Button>
                </div>

                <aside className="hidden w-72 shrink-0 xl:block">
                    <div className="sticky top-8 space-y-5 rounded-3xl border bg-card p-6 shadow-lg">
                        <div className="space-y-3">
                            <div className="flex items-center gap-2 text-xs font-bold uppercase">
                                <Sparkles className="h-4 w-4 text-primary" />
                                {i18n._('Magic Import')}
                            </div>
                            <div className="grid grid-cols-2 gap-2">
                                <Button
                                    type="button"
                                    size="sm"
                                    variant={!useGemini ? 'default' : 'outline'}
                                    onClick={() => setUseGemini(false)}
                                >
                                    {i18n._('Classic')}
                                </Button>
                                <Button
                                    type="button"
                                    size="sm"
                                    variant={useGemini ? 'default' : 'outline'}
                                    onClick={() => setUseGemini(true)}
                                >
                                    {i18n._('Gemini')}
                                </Button>
                            </div>
                            <label className="flex h-24 cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed text-xs text-muted-foreground hover:bg-muted/40">
                                <Upload className="mb-1 h-4 w-4" />
                                {i18n._('Import Photos')}
                                <input
                                    type="file"
                                    multiple
                                    accept="image/*"
                                    disabled={loadingOcr}
                                    className="hidden"
                                    onChange={(e) => void handleImportFiles(e.target.files)}
                                />
                            </label>
                        </div>

                        <Separator />

                        <Button
                            type="button"
                            disabled={submitting || loadingOcr}
                            onClick={() => setConfirmOpen(true)}
                            className="h-12 w-full font-bold uppercase"
                        >
                            {i18n._('Create')}
                        </Button>
                    </div>
                </aside>

                <CreateConfirmModal
                    open={confirmOpen}
                    onOpenChange={setConfirmOpen}
                    primaryLanguage={recipe.primary_language}
                    availableLanguages={languages}
                    submitting={submitting}
                    onConfirm={handleConfirmSubmit}
                />

                <Dialog open={ocrModalOpen} onOpenChange={setOcrModalOpen}>
                    <DialogContent className="max-w-4xl">
                        <p className="text-sm text-muted-foreground">
                            {i18n._('{count} images selected for regional OCR.', {
                                count: ocrFiles.length,
                            })}
                        </p>
                    </DialogContent>
                </Dialog>
            </div>
        </AdminLayout>
    );
}