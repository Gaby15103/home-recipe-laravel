use crate::models::{Recipe, User};
use laravel::model::{BelongsTo, Faker, IntoCreate, create, factory, model};
use laravel::str::{Uuid, uuid};
use laravel::time::Timestamp;
use serde_json::json;

#[model]
pub struct RecipeVersion {
    pub id: Uuid,
    pub recipe_id: Uuid,
    pub data: serde_json::Value,
    pub edited_by: Option<Uuid>,
    pub created_at: Timestamp,

    #[belongs_to(foreign_key = "recipe_id", owner_key = "id")]
    pub recipe: BelongsTo<Recipe>,

    #[belongs_to(foreign_key = "edited_by", owner_key = "id")]
    pub editor: BelongsTo<Option<User>>,
}

#[factory(RecipeVersion)]
pub struct RecipeVersionFactory;

impl RecipeVersionFactory {
    fn definition(_fake: &mut Faker) -> impl IntoCreate<RecipeVersion> {
        create!(RecipeVersion {
            id: uuid(),
            recipe_id: uuid(),
            data: json!({}),
            edited_by: None::<Uuid>,
            created_at: laravel::now(),
        })
    }
}
