import { RecipeEditor } from '@/components/recipe/RecipeEditor';
import type { TagItem } from '@/components/recipe/forms/TagsMultiSelect';
import type { Language, Unit } from '@/types/RecipeCreate';

interface Props {
    languages?: Language[];
    units?: Unit[];
    tags?: TagItem[];
}

export default function AdminRecipeCreate({
                                              languages = [],
                                              units = [],
                                              tags = [],
                                          }: Props) {
    return (
        <RecipeEditor
            mode="create"
            context="admin"
            submitUrl="/admin/recipe"
            languages={languages}
            units={units}
            tags={tags}
        />
    );
}