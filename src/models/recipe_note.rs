use crate::models::{Recipe, User};
use laravel::model::{BelongsTo, Faker, IntoCreate, create, factory, model};
use laravel::str::{Uuid, uuid};

#[model]
pub struct RecipeNote {
    pub id: Uuid,
    pub recipe_id: Uuid,
    pub author_id: Option<Uuid>,
    pub kind: String,
    pub title: Option<String>,
    pub body: String,
    pub target_type: String,
    pub target_id: Option<Uuid>,
    pub position: i32,

    #[belongs_to(foreign_key = "recipe_id", owner_key = "id")]
    pub recipe: BelongsTo<Recipe>,

    #[belongs_to(foreign_key = "author_id", owner_key = "id")]
    pub author: BelongsTo<Option<User>>,
}

#[factory(RecipeNote)]
pub struct RecipeNoteFactory;

impl RecipeNoteFactory {
    fn definition(fake: &mut Faker) -> impl IntoCreate<RecipeNote> {
        create!(RecipeNote {
            id: uuid(),
            recipe_id: uuid(),
            author_id: None::<Uuid>,
            kind: "tip",
            title: Some(fake.sentence()),
            body: fake.paragraph(),
            target_type: "recipe",
            target_id: None::<Uuid>,
            position: 0,
        })
    }

    pub fn substitution(self) -> Self {
        self.state(|note, _| note.kind("substitution"))
    }
}
