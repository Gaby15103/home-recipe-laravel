use crate::models::Ingredient;
use laravel::model::{BelongsTo, Faker, HasMany, IntoCreate, create, factory, model};
use laravel::str::{Uuid, uuid};

#[model]
pub struct IngredientUnit {
    pub id: Uuid,
    pub code: String,
    pub symbol: String,
    pub name_fr: String,
    pub name_en: String,
    pub system: String,
    pub base_unit_id: Option<Uuid>,
    pub conversion_factor: f64,
    pub is_fraction_allowed: bool,
    pub is_active: bool,

    #[belongs_to(foreign_key = "base_unit_id", owner_key = "id")]
    pub base_unit: BelongsTo<Option<IngredientUnit>>,

    #[has_many(foreign_key = "unit_id", local_key = "id")]
    pub ingredients: HasMany<Ingredient>,
}

#[factory(IngredientUnit)]
pub struct IngredientUnitFactory;

impl IngredientUnitFactory {
    fn definition(fake: &mut Faker) -> impl IntoCreate<IngredientUnit> {
        let code = format!("UNIT_{}", fake.unique().word().to_uppercase());
        create!(IngredientUnit {
            id: uuid(),
            code,
            symbol: "u",
            name_fr: fake.word(),
            name_en: fake.word(),
            system: "metric",
            base_unit_id: None::<Uuid>,
            conversion_factor: 1.0,
            is_fraction_allowed: false,
            is_active: true,
        })
    }
}
