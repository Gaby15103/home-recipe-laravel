import { RecipeEditor } from '@/components/recipe/RecipeEditor';
import type { TagItem } from '@/components/recipe/forms/TagsMultiSelect';
import type { Language, RecipeCreate, Unit } from '@/types/RecipeCreate';

interface Props {
    recipe: Partial<RecipeCreate> & { id: string | number };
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
                                            hasTranslation = false,
                                            translationLocale = null,
                                        }: Props) {
    return (
        <RecipeEditor
            mode="edit"
            context="admin"
            submitUrl={`/admin/recipe/${recipe.id}`}
            initialRecipe={recipe}
            languages={languages}
            units={units}
            tags={tags}
            hasTranslation={hasTranslation}
            translationLocale={translationLocale}
        />
    );
}