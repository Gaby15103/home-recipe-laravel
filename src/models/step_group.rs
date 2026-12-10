use crate::models::{Recipe, Step};
use laravel::model::{BelongsTo, Faker, HasMany, IntoCreate, create, factory, model};
use laravel::str::{Uuid, uuid};

#[model]
pub struct StepGroup {
    pub id: Uuid,
    pub recipe_id: Uuid,
    pub title: String,
    pub position: i32,

    #[belongs_to(foreign_key = "recipe_id", owner_key = "id")]
    pub recipe: BelongsTo<Recipe>,

    #[has_many(foreign_key = "step_group_id", local_key = "id")]
    pub steps: HasMany<Step>,
}

#[factory(StepGroup)]
pub struct StepGroupFactory;

impl StepGroupFactory {
    fn definition(fake: &mut Faker) -> impl IntoCreate<StepGroup> {
        create!(StepGroup {
            id: uuid(),
            recipe_id: uuid(),
            title: fake.words(20),
            position: 1,
        })
    }
}
