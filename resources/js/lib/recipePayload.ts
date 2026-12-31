import type { RecipeCreate, RecipeCreatePayload } from '@/types/RecipeCreate';

export function toRecipeCreatePayload(
    recipe: RecipeCreate,
    authorId: string | null,
    options?: { autoTranslate: boolean; targetLocales: string[] },
): RecipeCreatePayload {
    const tag_ids = recipe.tags
        .filter((t): t is Extract<RecipeCreate['tags'][number], { type: 'Existing' }> => t.type === 'Existing')
        .map((t) => t.id);

    const new_tags = recipe.tags
        .filter((t): t is Extract<RecipeCreate['tags'][number], { type: 'New' }> => t.type === 'New')
        .map((t) => t.name.trim())
        .filter(Boolean);

    return {
        source_locale: recipe.primary_language.toLowerCase(),
        title: recipe.title.trim(),
        description: recipe.description.trim() || null,
        image_url: typeof recipe.image_url === 'string' ? recipe.image_url : null,
        servings: recipe.servings,
        prep_time_minutes: recipe.prep_time_minutes,
        cook_time_minutes: recipe.cook_time_minutes,
        author: recipe.author,
        author_id: authorId,
        is_private: recipe.is_private,
        tag_ids,
        new_tags,
        ingredient_groups: recipe.ingredient_groups.map((group, gIdx) => ({
            title: group.title,
            position: group.position ?? gIdx,
            ingredients: group.ingredients.map((ing, iIdx) => ({
                unit_id: ing.unit_id,
                name: ing.data,
                quantity: ing.quantity ?? null,
                note: ing.note?.trim() || null,
                position: ing.position ?? iIdx,
            })),
        })),
        step_groups: recipe.step_groups.map((group, gIdx) => ({
            title: group.title,
            position: group.position ?? gIdx,
            steps: group.steps.map((step, sIdx) => ({
                position: step.position ?? sIdx,
                instruction: step.instruction,
                image_url: typeof step.image_url === 'string' ? step.image_url : null,
                duration_minutes: step.duration_minutes,
            })),
        })),
        ...(options
            ? {
                auto_translate: options.autoTranslate,
                target_locales: options.targetLocales,
            }
            : {}),
    };
}

export function buildRecipeFormData(
    recipe: RecipeCreate,
    authorId: string | null,
    options?: { autoTranslate: boolean; targetLocales: string[] },
): FormData {
    const payload = toRecipeCreatePayload(recipe, authorId, options);
    const formData = new FormData();

    formData.append('payload', JSON.stringify(payload));
    formData.append('title', payload.title);
    formData.append('source_locale', payload.source_locale);
    formData.append('servings', String(payload.servings));
    formData.append('prep_time_minutes', String(payload.prep_time_minutes));
    formData.append('cook_time_minutes', String(payload.cook_time_minutes));
    formData.append('is_private', String(payload.is_private));
    if (payload.description) formData.append('description', payload.description);
    if (payload.author) formData.append('author', payload.author);
    if (payload.author_id) formData.append('author_id', String(payload.author_id));

    formData.append('tags_json', JSON.stringify(payload.tag_ids));
    formData.append('ingredient_groups_json', JSON.stringify(payload.ingredient_groups));
    formData.append('step_groups_json', JSON.stringify(payload.step_groups));

    if (recipe.image_url instanceof File) {
        formData.append('cover_image', recipe.image_url);
    }

    recipe.step_groups.forEach((group) => {
        group.steps.forEach((step) => {
            if (step.image_url instanceof File) {
                formData.append('step_images[]', step.image_url);
            }
        });
    });

    return formData;
}