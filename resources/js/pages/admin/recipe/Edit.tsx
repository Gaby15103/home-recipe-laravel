import {i18n} from '@lingui/core';
import AdminLayout from '@/layouts/AdminLayout';
import type {BreadcrumbItem} from '@/types/NavItem';
import {RecipeEditor} from '@/components/recipe/RecipeEditor';
import type {TagItem} from '@/components/recipe/forms/TagsMultiSelect';
import type {Language, RecipeCreate, Unit} from '@/types/RecipeCreate';

interface Props {
    recipe: Partial<RecipeCreate> & {
        id: string | number;
        title?: string;
        translations?: Record<string, unknown>;
    };
    languages?: Language[];
    units?: Unit[];
    tags?: TagItem[];
    hasTranslation?: boolean;
    translationLocale?: string | null;
}

export default function AdminRecipeEdit({
                                            recipe,
                                            languages = [],
                                            units = [],
                                            tags = [],
                                            hasTranslation,
                                            translationLocale = null,
                                        }: Props) {
    const derivedHasTranslation =
        hasTranslation ??
        Boolean(recipe.translations && Object.keys(recipe.translations).length > 0);

    const breadcrumbs: BreadcrumbItem[] = [
        {title: i18n._('Admin'), href: '/admin'},
        {title: i18n._('Recipes'), href: '/admin/recipe'},
        {title: recipe.title ?? String(recipe.id), href: `/admin/recipe/${recipe.id}`},
        {title: i18n._('Edit')},
    ];

    return (
        <RecipeEditor
            mode="edit"
            context="admin"
            submitUrl={`/admin/recipe/${recipe.id}`}
            initialRecipe={recipe}
            languages={languages}
            units={units}
            tags={tags}
            hasTranslation={derivedHasTranslation}
            translationLocale={translationLocale}
        />
    );
}