use laravel::model::{BelongsToMany, Faker, IntoCreate, create, factory, model};

use crate::models::User;

#[model]
pub struct Role {
    pub id: u64,
    pub name: String,
    pub description: String,
    #[belongs_to_many(table = "user_roles", foreign_join_key = "role_id", related_join_key = "user_id")]
    pub users: BelongsToMany<User>,
}

#[factory(Role)]
pub struct RoleFactory;

impl RoleFactory {
    fn definition(fake: &mut Faker) -> impl IntoCreate<Role> {
        create!(Role {
            name: fake.name(),
            description: fake.paragraph(),
        })
    }
}
