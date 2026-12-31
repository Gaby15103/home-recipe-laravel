use laravel::model::{model, BelongsTo, HasMany, factory, Faker, IntoCreate, create};
use laravel::str::Uuid;
use laravel::time::Timestamp;
use crate::models::{Recipe, User};

#[model(table="recipe_comments")]
pub struct Comment {
    pub id: Uuid,
    pub recipe_id: Uuid,
    pub user_id: Option<Uuid>,
    pub parent_id: Option<Uuid>,
    pub content: String,
    pub edited_at: Option<Timestamp>,
    pub deleted_at: Option<Timestamp>,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,

    #[belongs_to]
    pub recipe: BelongsTo<Recipe>,

    #[belongs_to]
    pub user: BelongsTo<Option<User>>,

    #[belongs_to(foreign_key = "parent_id")]
    pub parent: BelongsTo<Option<Comment>>,

    #[has_many(foreign_key = "parent_id")]
    pub replies: HasMany<Comment>,
}