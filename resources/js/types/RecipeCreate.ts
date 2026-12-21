export interface Language {
    code: string;
    name: string;
    is_default?: boolean;
}

export interface Unit {
    id: string;
    name_en: string;
    name_fr: string;
    symbol: string;
}

export type InputTag =
    | { type: 'Existing'; id: string | number }
    | { type: 'New'; name: string };

export interface IngredientCreate {
    quantity: number;
    unit_id: string;
    position: number;
    data: string;
    note?: string;
}

export interface IngredientGroupCreate {
    position: number;
    title: string;
    ingredients: IngredientCreate[];
}

export interface StepCreate {
    position: number;
    duration_minutes: number | null;
    image_url: File | string | null;
    instruction: string;
}

export interface StepGroupCreate {
    position: number;
    title: string;
    steps: StepCreate[];
}

export interface RecipeCreate {
    title: string;
    description: string;
    image_url: File | string | null;
    primary_language: string;
    servings: number;
    prep_time_minutes: number;
    cook_time_minutes: number;
    author: string | null;
    author_id: string | null;
    is_private: boolean;
    tags: InputTag[];
    ingredient_groups: IngredientGroupCreate[];
    step_groups: StepGroupCreate[];
    auto_translate?: boolean;
    target_locales?: string[];
}