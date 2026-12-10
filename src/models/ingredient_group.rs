use crate::models::{Ingredient, Recipe};
use laravel::model::{BelongsTo, Faker, HasMany, IntoCreate, create, factory, model};
use laravel::str::{Uuid, uuid};

#[model]
pub struct IngredientGroup {
    pub id: Uuid,
    pub recipe_id: Uuid,
    pub title: String,
    pub position: i32,

    #[belongs_to(foreign_key = "recipe_id", owner_key = "id")]
    pub recipe: BelongsTo<Recipe>,

    #[has_many(foreign_key = "ingredient_group_id", local_key = "id")]
    pub ingredients: HasMany<Ingredient>,
}

#[factory(IngredientGroup)]
pub struct IngredientGroupFactory;

impl IngredientGroupFactory {
    fn definition(fake: &mut Faker) -> impl IntoCreate<IngredientGroup> {
        create!(IngredientGroup {
            id: uuid(),
            recipe_id: uuid(),
            title: fake.words(20),
            position: 1,
        })
    }
}
