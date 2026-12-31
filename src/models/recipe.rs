use crate::models::{Comment, IngredientGroup, RecipeNote, RecipeVersion, StepGroup, Tag, User};
use laravel::model::{BelongsTo, BelongsToMany, Faker, HasMany, IntoCreate, create, factory, model};
use laravel::str::{Uuid, uuid};
use laravel::time::civil::DateTime;
use laravel::time::Timestamp;
use serde_json::json;
use crate::models::rating::Rating;

#[model]
pub struct Recipe {
    pub id: Uuid,
    pub source_locale: String,
    pub title: String,
    pub description: Option<String>,
    pub image_url: Option<String>,
    pub servings: i32,
    pub prep_time_minutes: i32,
    pub cook_time_minutes: i32,
    pub author: Option<String>,
    pub author_id: Option<Uuid>,
    pub is_private: bool,
    pub translations: serde_json::Value,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,

    #[belongs_to(foreign_key = "author_id", owner_key = "id")]
    pub owner: BelongsTo<Option<User>>,

    #[has_many(foreign_key = "recipe_id", local_key = "id")]
    pub ingredient_groups: HasMany<IngredientGroup>,

    #[has_many(foreign_key = "recipe_id", local_key = "id")]
    pub step_groups: HasMany<StepGroup>,

    #[has_many(foreign_key = "recipe_id", local_key = "id")]
    pub notes: HasMany<RecipeNote>,

    #[has_many(foreign_key = "recipe_id", local_key = "id")]
    pub versions: HasMany<RecipeVersion>,

    #[belongs_to_many(table = "recipe_tags", foreign_join_key = "recipe_id", related_join_key = "tag_id")]
    pub tags: BelongsToMany<Tag>,

    #[has_many]
    pub comments: HasMany<Comment>,

    #[has_many]
    pub ratings: HasMany<Rating>,
}

#[factory(Recipe)]
pub struct RecipeFactory;

impl RecipeFactory {
    fn definition(fake: &mut Faker) -> impl IntoCreate<Recipe> {
        create!(Recipe {
            id: uuid(),
            source_locale: "fr",
            title: fake.sentence(),
            description: Some(fake.paragraph()),
            image_url: None::<String>,
            servings: 4,
            prep_time_minutes: 15,
            cook_time_minutes: 30,
            author: Some(fake.name()),
            author_id: None::<Uuid>,
            is_private: true,
            translations: json!({}),
        })
    }

    pub fn public(self) -> Self {
        self.state(|recipe, _| recipe.is_private(false))
    }

    pub fn english(self) -> Self {
        self.state(|recipe, _| recipe.source_locale("en"))
    }
}
