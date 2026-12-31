use laravel::model::{model, BelongsTo, HasMany};
use laravel::str::Uuid;
use laravel::time::civil::Time;
use laravel::time::Timestamp;
use crate::models::{Recipe, User};

#[model(table="recipe_ratings")]
pub struct Rating {
    pub id: Uuid,
    pub recipe_id: Uuid,
    pub user_id: Uuid,
    pub rating: i32,
    pub rated_at: Timestamp,

    #[belongs_to]
    pub recipe: BelongsTo<Recipe>,

    #[belongs_to]
    pub user: BelongsTo<User>,
}