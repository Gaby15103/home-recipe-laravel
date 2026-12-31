import {type ReactNode, useMemo, useState} from 'react';
import { Link } from '@inertiajs/react';
import { i18n } from '@lingui/core';
import {
    ArrowDown,
    Bookmark,
    Check,
    Image as ImageIcon,
    Minus,
    Plus,
    Printer,
    Share2,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { RecipeComments, type RecipeComment } from '@/components/recipe/RecipeComments';
import PublicLayout from "@/layouts/PublicLayout";

interface IngredientUnit {
    id: string;
    symbol: string;
    name?: string;
}

interface Ingredient {
    id: string;
    name: string;
    quantity: string | number | null;
    note?: string | null;
    unit_id: string;
}

interface IngredientGroup {
    id: string;
    title: string;
    ingredients?: Ingredient[];
}

interface Step {
    id: string;
    instruction: string;
    duration_minutes?: number | null;
    image_url?: string | null;
}

interface StepGroup {
    id: string;
    title: string;
    steps?: Step[];
}

interface Recipe {
    id: string;
    title: string;
    description?: string | null;
    image_url?: string | null;
    source_locale: string;
    servings: number;
    prep_time_minutes: number;
    cook_time_minutes: number;
    author?: string | null;
    tags?: { id: string; name: string }[];
    ingredient_groups?: IngredientGroup[];
    step_groups?: StepGroup[];
}

interface Props {
    recipe: Recipe;
    units?: IngredientUnit[];
    comments?: RecipeComment[];
}

type MobileTab = 'ingredients' | 'preparation' | 'discussion';

function formatQuantity(qty: string | number | null, scale: number): string {
    if (qty === null || qty === undefined || qty === '') return '';
    const num = Number(qty);
    if (Number.isNaN(num)) return String(qty);
    const scaled = num * scale;
    return Number.isInteger(scaled) ? String(scaled) : scaled.toFixed(1).replace(/\.0$/, '');
}

export default function RecipeShow({ recipe, units = [], comments = [] }: Props) {
    const [scale, setScale] = useState(1);
    const [checked, setChecked] = useState<Record<string, boolean>>({});
    const [showStepImages, setShowStepImages] = useState(true);
    const [cookMode, setCookMode] = useState(false);
    const [mobileTab, setMobileTab] = useState<MobileTab>('ingredients');

    const unitMap = useMemo(() => {
        const m = new Map<string, string>();
        for (const u of units) m.set(u.id, u.symbol);
        return m;
    }, [units]);

    const ingredientGroups = recipe.ingredient_groups ?? [];
    const stepGroups = recipe.step_groups ?? [];
    const tags = recipe.tags ?? [];

    function toggleIngredient(id: string) {
        setChecked((prev) => ({ ...prev, [id]: !prev[id] }));
    }

    const coverSrc = recipe.image_url
        ? recipe.image_url.startsWith('http') || recipe.image_url.startsWith('/')
            ? recipe.image_url
            : `/storage/${recipe.image_url}`
        : null;

    return (
        <div className="mx-auto max-w-6xl space-y-8 px-4 py-6 sm:px-6 lg:py-8">
            {/* Breadcrumb */}
            <nav className="text-xs text-muted-foreground">
                <Link href="/recipes" className="hover:text-foreground">
                    {i18n._('Explorer')}
                </Link>
                {' / '}
                <span className="text-foreground">{recipe.title}</span>
            </nav>

            {/* Hero Section: Mobile = Title -> Image -> Buttons | Desktop = Split */}
            <header className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_26rem] lg:items-center">
                <div className="space-y-4">
                    {tags.length > 0 && (
                        <div className="flex flex-wrap gap-1.5">
                            {tags.map((t) => (
                                <Badge key={t.id} variant="secondary">
                                    {t.name}
                                </Badge>
                            ))}
                        </div>
                    )}

                    <h1 className="font-serif text-4xl font-semibold leading-tight tracking-tight sm:text-5xl">
                        {recipe.title}
                    </h1>

                    <p className="text-sm text-muted-foreground">
                        {i18n._('Par {author}', { author: recipe.author ?? i18n._('Anonyme') })} ·{' '}
                        {i18n._('Recette originale en {lang}', {
                            lang: recipe.source_locale.toUpperCase(),
                        })}
                    </p>

                    {/* Mobile Image sits right after title */}
                    {coverSrc && (
                        <div className="overflow-hidden rounded-2xl border bg-muted lg:hidden">
                            <img
                                src={coverSrc}
                                alt={recipe.title}
                                className="aspect-[16/10] w-full object-cover"
                            />
                        </div>
                    )}

                    {/* Action Buttons */}
                    <div className="flex flex-wrap items-center gap-2 pt-1">
                        <Button
                            onClick={() => {
                                setMobileTab('ingredients');
                                document
                                    .getElementById('ingredients')
                                    ?.scrollIntoView({ behavior: 'smooth' });
                            }}
                        >
                            <ArrowDown className="mr-1.5 h-4 w-4" />
                            {i18n._('Aller aux ingrédients')}
                        </Button>
                        <Button variant="outline">
                            <Bookmark className="mr-1.5 h-4 w-4" />
                            {i18n._('Enregistrer')}
                        </Button>
                        <Button variant="outline" onClick={() => window.print()}>
                            <Printer className="mr-1.5 h-4 w-4" />
                            {i18n._('Imprimer')}
                        </Button>
                        <Button
                            variant="outline"
                            onClick={() => navigator.clipboard?.writeText(window.location.href)}
                        >
                            <Share2 className="mr-1.5 h-4 w-4" />
                            {i18n._('Partager')}
                        </Button>
                    </div>
                </div>

                {/* Desktop Image */}
                {coverSrc && (
                    <div className="hidden overflow-hidden rounded-2xl border bg-muted lg:block">
                        <img
                            src={coverSrc}
                            alt={recipe.title}
                            className="aspect-[4/3] w-full object-cover"
                        />
                    </div>
                )}
            </header>

            {/* Mobile Tab Switcher */}
            <div className="flex items-center gap-2 overflow-x-auto border-b pb-3 lg:hidden">
                <Button
                    size="sm"
                    variant={mobileTab === 'ingredients' ? 'default' : 'outline'}
                    onClick={() => setMobileTab('ingredients')}
                >
                    {i18n._('Ingrédients')}
                </Button>
                <Button
                    size="sm"
                    variant={mobileTab === 'preparation' ? 'default' : 'outline'}
                    onClick={() => setMobileTab('preparation')}
                >
                    {i18n._('Préparation')}
                </Button>
                <Button
                    size="sm"
                    variant={mobileTab === 'discussion' ? 'default' : 'outline'}
                    onClick={() => setMobileTab('discussion')}
                >
                    {i18n._('Discussion')} · {comments.length}
                </Button>
            </div>

            {/* Main Content Grid */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-[22rem_minmax(0,1fr)]">
                {/* Ingredients Column */}
                <section
                    id="ingredients"
                    className={`h-fit rounded-2xl border bg-card p-5 lg:sticky lg:top-6 lg:block ${
                        mobileTab === 'ingredients' ? 'block' : 'hidden'
                    }`}
                >
                    <h2 className="font-serif text-2xl font-semibold">
                        {i18n._('Ingrédients')}
                    </h2>

                    <div className="mt-3 flex items-center justify-between border-b pb-4">
                        <span className="text-sm text-muted-foreground">
                            {Math.round(recipe.servings * scale)} {i18n._('portions')}
                        </span>
                        <div className="inline-flex items-center gap-1 rounded-full border p-0.5">
                            <Button
                                size="icon"
                                variant="ghost"
                                className="h-7 w-7 rounded-full"
                                onClick={() => setScale((s) => Math.max(0.5, s - 0.5))}
                            >
                                <Minus className="h-3.5 w-3.5" />
                            </Button>
                            <span className="min-w-[2.25rem] text-center text-xs font-semibold">
                                {scale}×
                            </span>
                            <Button
                                size="icon"
                                variant="ghost"
                                className="h-7 w-7 rounded-full"
                                onClick={() => setScale((s) => s + 0.5)}
                            >
                                <Plus className="h-3.5 w-3.5" />
                            </Button>
                        </div>
                    </div>

                    <div className="mt-4 space-y-5">
                        {ingredientGroups.map((group) => (
                            <div key={group.id} className="space-y-2">
                                {group.title && (
                                    <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                                        {group.title}
                                    </h3>
                                )}
                                <ul className="divide-y">
                                    {(group.ingredients ?? []).map((ing) => {
                                        const isDone = Boolean(checked[ing.id]);
                                        const qty = formatQuantity(ing.quantity, scale);
                                        const sym = unitMap.get(ing.unit_id) ?? '';
                                        return (
                                            <li key={ing.id}>
                                                <button
                                                    type="button"
                                                    onClick={() => toggleIngredient(ing.id)}
                                                    className={`flex w-full items-start gap-2.5 py-2.5 text-left text-sm transition-opacity ${
                                                        isDone ? 'opacity-50 line-through' : ''
                                                    }`}
                                                >
                                                    <span
                                                        className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
                                                            isDone
                                                                ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-foreground)]'
                                                                : 'border-border'
                                                        }`}
                                                    >
                                                        {isDone && <Check className="h-3 w-3" />}
                                                    </span>
                                                    <span>
                                                        {(qty || sym) && (
                                                            <strong className="mr-1.5 font-semibold">
                                                                {qty} {sym}
                                                            </strong>
                                                        )}
                                                        <span>{ing.name}</span>
                                                        {ing.note && (
                                                            <span className="ml-1 text-xs text-muted-foreground">
                                                                ({ing.note})
                                                            </span>
                                                        )}
                                                    </span>
                                                </button>
                                            </li>
                                        );
                                    })}
                                </ul>
                            </div>
                        ))}
                    </div>

                    <div className="mt-5 flex items-center justify-between border-t pt-4">
                        <span className="text-sm font-medium">{i18n._('Mode cuisine')}</span>
                        <Button
                            size="sm"
                            variant={cookMode ? 'default' : 'outline'}
                            onClick={() => setCookMode((v) => !v)}
                        >
                            {cookMode ? i18n._('Activé') : i18n._('Désactivé')}
                        </Button>
                    </div>
                </section>

                {/* Preparation Column */}
                <section
                    id="preparation"
                    className={`rounded-2xl border bg-card p-5 sm:p-6 lg:block ${
                        mobileTab === 'preparation' ? 'block' : 'hidden'
                    }`}
                >
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b pb-4">
                        <h2 className="font-serif text-2xl font-semibold">
                            {i18n._('Préparation')}
                        </h2>
                        <Button
                            size="sm"
                            variant="outline"
                            onClick={() => setShowStepImages((v) => !v)}
                        >
                            <ImageIcon className="mr-1.5 h-3.5 w-3.5" />
                            {showStepImages
                                ? i18n._('Images des étapes : afficher')
                                : i18n._('Images des étapes : masquer')}
                        </Button>
                    </div>

                    <div className="mt-5 space-y-6">
                        {stepGroups.map((group) => (
                            <div key={group.id} className="space-y-3">
                                {group.title && (
                                    <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                                        {group.title}
                                    </h3>
                                )}
                                <ol className="space-y-4">
                                    {(group.steps ?? []).map((step, idx) => {
                                        const stepImg = step.image_url
                                            ? step.image_url.startsWith('http') ||
                                            step.image_url.startsWith('/')
                                                ? step.image_url
                                                : `/storage/${step.image_url}`
                                            : null;
                                        return (
                                            <li
                                                key={step.id}
                                                className={`flex gap-4 rounded-xl border p-4 ${
                                                    cookMode ? 'text-base leading-relaxed' : 'text-sm'
                                                }`}
                                            >
                                                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-muted font-mono text-xs font-semibold">
                                                    {String(idx + 1).padStart(2, '0')}
                                                </span>
                                                <div className="min-w-0 flex-1 space-y-2.5">
                                                    <p className="text-foreground/90">
                                                        {step.instruction}
                                                    </p>
                                                    {step.duration_minutes != null && (
                                                        <p className="text-xs text-muted-foreground">
                                                            {step.duration_minutes} min
                                                        </p>
                                                    )}
                                                    {showStepImages && stepImg && (
                                                        <img
                                                            src={stepImg}
                                                            alt={`Étape ${idx + 1}`}
                                                            className="max-h-64 rounded-xl border object-cover"
                                                        />
                                                    )}
                                                </div>
                                            </li>
                                        );
                                    })}
                                </ol>
                            </div>
                        ))}
                    </div>
                </section>
            </div>

            {/* Reddit-style Threaded Discussion */}
            <div className={`lg:block ${mobileTab === 'discussion' ? 'block' : 'hidden'}`}>
                <RecipeComments recipeId={recipe.id} comments={comments} />
            </div>
        </div>
    );
}
RecipeShow.layout = (page: ReactNode) => <PublicLayout>{page}</PublicLayout>;