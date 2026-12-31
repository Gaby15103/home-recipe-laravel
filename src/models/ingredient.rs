use crate::models::{IngredientGroup, IngredientUnit};
use laravel::model::{BelongsTo, Faker, IntoCreate, create, factory, model};
use laravel::numeric::Decimal;
use laravel::str::{Uuid, uuid};

#[model]
pub struct Ingredient {
    pub id: Uuid,
    pub ingredient_group_id: Uuid,
    pub unit_id: Uuid,
    pub name: String,
    pub quantity: Option<Decimal>,
    pub note: Option<String>,
    pub position: i32,

    #[belongs_to(foreign_key = "ingredient_group_id", owner_key = "id")]
    pub group: BelongsTo<IngredientGroup>,

    #[belongs_to(foreign_key = "unit_id", owner_key = "id")]
    pub unit: BelongsTo<IngredientUnit>,
}

#[factory(Ingredient)]
pub struct IngredientFactory;

impl IngredientFactory {
    fn definition(fake: &mut Faker) -> impl IntoCreate<Ingredient> {
        create!(Ingredient {
            id: uuid(),
            ingredient_group_id: uuid(),
            unit_id: uuid(),
            name: fake.word(),
            quantity: Some(Decimal::from(1)),
            note: None::<String>,
            position: 1,
        })
    }
}
