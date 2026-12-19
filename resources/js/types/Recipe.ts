export type LocaleCode = "en" | "fr" | (string & {});

export type RecipeNoteTargetType = "recipe" | "ingredient" | "step" | "group";

export interface RecipeTag {
    id: number | string;
    name: string;
}

export interface IngredientUnit {
    id: string;
    name: string;
    abbreviation?: string | null;
}

export interface RecipeIngredient {
    id: string;
    ingredient_group_id: string;
    name: string;
    quantity?: number | null;
    unit_id?: string | null;
    unit?: IngredientUnit | null;
    notes?: string | null;
    sort_order: number;
}

export interface IngredientGroup {
    id: string;
    recipe_id: string;
    name: string;
    sort_order: number;
    ingredients: RecipeIngredient[];
}

export interface RecipeStep {
    id: string;
    step_group_id: string;
    instruction: string;
    duration_minutes?: number | null;
    sort_order: number;
}

export interface StepGroup {
    id: string;
    recipe_id: string;
    name: string;
    sort_order: number;
    steps: RecipeStep[];
}

export interface RecipeNote {
    id: string;
    recipe_id: string;
    author_id?: string | null;
    target_type: RecipeNoteTargetType;
    target_id?: string | null;
    body: string;
    created_at?: string | null;
    updated_at?: string | null;
}

export interface RecipeVersion {
    id: string;
    recipe_id: string;
    version_number: number;
    created_by?: string | null;
    created_at?: string | null;
    snapshot: Record<string, unknown>;
}

export interface RecipeTranslationPayload {
    title?: string;
    description?: string | null;
    ingredient_groups?: Record<string, string>;
    ingredients?: Record<string, string>;
    step_groups?: Record<string, string>;
    steps?: Record<string, string>;
    notes?: Record<string, string>;
}

export interface RecipeView {
    id: string;
    author_id?: string | null;
    author?: string | null;
    title: string;
    description?: string | null;
    image_url?: string | null;
    servings: number;
    prep_time_minutes?: number | null;
    cook_time_minutes?: number | null;
    difficulty?: string | null;
    is_private: boolean;
    source_locale: LocaleCode;
    translations?: Record<string, RecipeTranslationPayload>;
    tags: RecipeTag[];
    ingredient_groups?: IngredientGroup[];
    step_groups?: StepGroup[];
    notes?: RecipeNote[];
    created_at?: string | null;
    updated_at?: string | null;
}

export interface RecipeFilter {
    scope: boolean;
    search: string | null;
    ingredient: string[];
    tags: string | null;
    min_prep: number | null;
    max_prep: number | null;
    min_cook: number | null;
    max_cook: number | null;
    min_steps: number | null;
    max_steps: number | null;
    date_from: string | null;
    date_to: string | null;
    lang: LocaleCode | null;
}

export interface RecipeListPageProps {
    recipes: RecipeView[];
    filters?: Partial<RecipeFilter> | null;
}

export interface RecipeShowPageProps {
    recipe: RecipeView;
    locale: LocaleCode;
}