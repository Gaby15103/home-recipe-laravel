use crate::models::Recipe;
use laravel::model::{BelongsToMany, Faker, IntoCreate, create, factory, model};

#[model]
pub struct Tag {
    pub id: u64,
    pub name: String,

    #[belongs_to_many(
        table = "recipe_tags",
        foreign_join_key = "tag_id",
        related_join_key = "recipe_id",
    )]
    pub recipes: BelongsToMany<Recipe>,
}

#[factory(Tag)]
pub struct TagFactory;

impl TagFactory {
    fn definition(fake: &mut Faker) -> impl IntoCreate<Tag> {
        create!(Tag {
            name: fake.unique().word(),
        })
    }
}