use crate::models::StepGroup;
use laravel::model::{BelongsTo, Faker, IntoCreate, create, factory, model};
use laravel::str::{Uuid, uuid};

#[model]
pub struct Step {
    pub id: Uuid,
    pub step_group_id: Uuid,
    pub position: i32,
    pub instruction: String,
    pub image_url: Option<String>,
    pub duration_minutes: Option<i32>,

    #[belongs_to(foreign_key = "step_group_id", owner_key = "id")]
    pub group: BelongsTo<StepGroup>,
}

#[factory(Step)]
pub struct StepFactory;

impl StepFactory {
    fn definition(fake: &mut Faker) -> impl IntoCreate<Step> {
        create!(Step {
            id: uuid(),
            step_group_id: uuid(),
            position: 1,
            instruction: fake.paragraph(),
            image_url: None::<String>,
            duration_minutes: Some(10),
        })
    }
}
