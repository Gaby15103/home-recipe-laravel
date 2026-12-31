import {type ReactNode, useEffect, useState} from "react";
import { Link, router } from "@inertiajs/react";
import { Clock, Flame, Loader2, Search, Utensils } from "lucide-react";
import { Button } from "@/components/ui/button";
import { RecipeFilterPanel } from "./RecipeFilterPanel";
import type {RecipeFilter, RecipeView} from "@/types/Recipe";
import PublicLayout from "@/layouts/PublicLayout";

interface RecipeListProps {
    recipes: RecipeView[];
    filters?: RecipeFilter;
}
const EMPTY_FILTERS: RecipeFilter = {
    scope: false,
    search: "",
    ingredient: [],
    tags: "",
    min_prep: null,
    max_prep: null,
    min_cook: null,
    max_cook: null,
    min_steps: null,
    max_steps: null,
    date_from: null,
    date_to: null,
    lang: null,
};

function normalizeFilters(raw?: RecipeFilter): RecipeFilter {
    return {
        scope: raw?.scope ?? false,
        search: raw?.search ?? "",
        ingredient: raw?.ingredient ?? [],
        tags: raw?.tags ?? "",
        min_prep: raw?.min_prep ?? null,
        max_prep: raw?.max_prep ?? null,
        min_cook: raw?.min_cook ?? null,
        max_cook: raw?.max_cook ?? null,
        min_steps: raw?.min_steps ?? null,
        max_steps: raw?.max_steps ?? null,
        date_from: raw?.date_from ?? null,
        date_to: raw?.date_to ?? null,
        lang: raw?.lang ?? null,
    };
}

function toQueryParams(f: RecipeFilter): Record<string, string | string[] | boolean> {
    const params: Record<string, string | string[] | boolean> = {};

    if (f.scope) params.scope = true;
    if (f.search?.trim()) params.search = f.search.trim();
    if (f.ingredient?.length) params.ingredient = f.ingredient;
    if (f.tags?.trim()) params.tags = f.tags.trim();
    if (f.min_prep != null) params.min_prep = String(f.min_prep);
    if (f.max_prep != null) params.max_prep = String(f.max_prep);
    if (f.min_cook != null) params.min_cook = String(f.min_cook);
    if (f.max_cook != null) params.max_cook = String(f.max_cook);
    if (f.min_steps != null) params.min_steps = String(f.min_steps);
    if (f.max_steps != null) params.max_steps = String(f.max_steps);
    if (f.date_from) params.date_from = f.date_from;
    if (f.date_to) params.date_to = f.date_to;
    if (f.lang?.trim()) params.lang = f.lang.trim();

    return params;
}

export default function RecipeList({ recipes, filters }: RecipeListProps) {
    const [formFilters, setFormFilters] = useState<RecipeFilter>(() => normalizeFilters(filters));
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        setFormFilters(normalizeFilters(filters));
    }, [filters]);

    function applyFilters(next: RecipeFilter = formFilters) {
        router.get("/recipe", toQueryParams(next), {
            preserveState: true,
            preserveScroll: true,
            replace: true,
            onStart: () => setLoading(true),
            onFinish: () => setLoading(false),
        });
    }

    function resetFilters() {
        const cleared = normalizeFilters(EMPTY_FILTERS);
        setFormFilters(cleared);
        applyFilters(cleared);
    }


    return (
        <div className="container mx-auto space-y-8 p-4">
            <div className="flex flex-col gap-2">
                <h1 className="text-3xl font-bold tracking-tight md:text-4xl">Recipes</h1>
                <p className="text-muted-foreground">
                    Discover culinary secrets from around the world.
                </p>
            </div>

            <div className="rounded-xl border bg-card p-4 shadow-sm">
                <RecipeFilterPanel
                    value={formFilters}
                    onChange={setFormFilters}
                    onSearch={() => applyFilters(formFilters)}
                    onReset={resetFilters}
                />
            </div>

            {loading ? (
                <div className="flex h-64 flex-col items-center justify-center gap-4">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" role="status" aria-label="Loading" />
                    <p className="animate-pulse text-sm text-muted-foreground">Loading...</p>
                </div>
            ) : recipes.length > 0 ? (
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                    {recipes.map((recipe) => {
                        const tags = recipe.tags ?? [];
                        const totalMinutes = (recipe.prep_time_minutes ?? 0) + (recipe.cook_time_minutes ?? 0);

                        const coverSrc = recipe.image_url
                            ? recipe.image_url.startsWith('http') || recipe.image_url.startsWith('/')
                                ? recipe.image_url
                                : `/storage/${recipe.image_url}`
                            : null;

                        return (
                            <Link
                                key={recipe.id}
                                href={`/recipe/${recipe.id}`}
                                className="group flex flex-col overflow-hidden rounded-xl border bg-card shadow-sm transition-all hover:-translate-y-1 hover:shadow-md"
                            >
                                <div className="relative aspect-video w-full overflow-hidden bg-muted">
                                    {recipe.image_url ? (
                                        <img
                                            src={coverSrc!}
                                            alt={recipe.title}
                                            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                                        />
                                    ) : (
                                        <div className="flex h-full w-full items-center justify-center text-muted-foreground/20">
                                            <Utensils className="h-12 w-12" />
                                        </div>
                                    )}

                                    <div className="absolute top-2 right-2 flex gap-1">
                    <span className="rounded-full bg-black/50 px-2 py-0.5 text-[10px] font-bold text-white uppercase backdrop-blur-md">
                      {recipe.servings} servings
                    </span>
                                    </div>
                                </div>

                                <div className="flex flex-grow flex-col p-4">
                                    <h2 className="mb-2 line-clamp-1 text-lg font-bold transition-colors group-hover:text-primary">
                                        {recipe.title}
                                    </h2>

                                    {recipe.description && (
                                        <p className="mb-4 line-clamp-2 h-10 text-sm text-muted-foreground italic">
                                            {recipe.description}
                                        </p>
                                    )}

                                    <div className="mt-auto flex items-center justify-between border-t pt-4 text-xs text-muted-foreground">
                                        <div className="flex items-center gap-3">
                      <span className="flex items-center gap-1">
                        <Clock className="h-3 w-3" /> {totalMinutes}m
                      </span>
                                            <span className="flex items-center gap-1">
                        <Flame className="h-3 w-3 text-orange-500" /> {recipe.difficulty ?? "Easy"}
                      </span>
                                        </div>
                                    </div>

                                    {tags.length > 0 && (
                                        <div className="mt-3 flex flex-wrap gap-1">
                                            {tags.slice(0, 3).map((tag) => (
                                                <span
                                                    key={tag.id}
                                                    className="rounded-md bg-secondary px-2 py-0.5 text-[10px] font-medium text-secondary-foreground"
                                                >
                          #{tag.name}
                        </span>
                                            ))}
                                            {tags.length > 3 && (
                                                <span className="text-[10px] text-muted-foreground">
                          +{tags.length - 3}
                        </span>
                                            )}
                                        </div>
                                    )}
                                </div>
                            </Link>
                        );
                    })}
                </div>
            ) : (
                <div className="flex flex-col items-center justify-center rounded-xl border bg-muted/10 py-20 text-center">
                    <Search className="mb-4 h-12 w-12 text-muted-foreground opacity-20" />
                    <h3 className="text-xl font-semibold">No recipes found</h3>
                    <p className="mx-auto mt-2 max-w-xs text-muted-foreground">
                        Try adjusting your filters or search terms.
                    </p>
                    <Button variant="outline" className="mt-6" onClick={resetFilters}>
                        Reset filters
                    </Button>
                </div>
            )}
        </div>
    );
}

RecipeList.layout = (page: ReactNode) => <PublicLayout>{page}</PublicLayout>;