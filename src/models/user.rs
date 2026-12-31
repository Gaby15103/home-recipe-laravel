use crate::models::{Comment, Recipe, RecipeNote, Role, UserSession};
use laravel::auth::{Authenticatable, RememberToken};
use laravel::hash::PasswordHash;
use laravel::model::{create, factory, model, BelongsToMany, Faker, HasMany, IntoCreate, Relation};
use laravel::str::{Uuid, uuid};
use laravel::time::Timestamp;
use serde_json::json;
use crate::models::rating::Rating;

#[model]
#[derive(Authenticatable)]
pub struct User {
    pub id: Uuid,
    pub email: String,
    pub username: String,
    pub first_name: String,
    pub last_name: String,
    #[serde(skip)]
    pub password: PasswordHash,
    #[serde(skip)]
    pub remember_token: Option<RememberToken>,
    pub avatar_url: Option<String>,
    pub preferences: serde_json::Value,
    #[default]
    pub is_active: bool,
    pub email_verified_at: Option<Timestamp>,
    pub last_login_at: Option<Timestamp>,
    pub two_factor_secret: Option<String>,
    pub two_factor_recovery_codes: Option<serde_json::Value>,
    pub two_factor_confirmed_at: Option<Timestamp>,
    pub two_factor_challenge_token: Option<String>,
    pub two_factor_challenge_expires_at: Option<Timestamp>,
    #[belongs_to_many(table = "user_roles", foreign_join_key = "user_id", related_join_key = "role_id")]
    pub roles: BelongsToMany<Role>,
    #[has_many(foreign_key = "user_id", local_key = "id")]
    pub sessions: HasMany<UserSession>,
    #[has_many(foreign_key = "author_id", local_key = "id")]
    pub recipes: HasMany<Recipe>,

    #[has_many(foreign_key = "author_id", local_key = "id")]
    pub recipe_notes: HasMany<RecipeNote>,

    #[has_many]
    pub comments: HasMany<Comment>,

    #[has_many]
    pub ratings: HasMany<Rating>,
}

impl User {
    pub fn has_any_role(&self, allowed: &[&str]) -> bool {
        self.roles.iter().any(|role| allowed.contains(&role.name.as_str()))
    }
    pub fn full_name(&self) -> String {
        format!("{} {}", self.first_name, self.last_name)
    }
}

#[factory(User)]
pub struct UserFactory;

impl UserFactory {
    fn definition(fake: &mut Faker) -> impl IntoCreate<User> {
        let first_name = fake.first_name();
        let last_name = fake.last_name();
        let username = fake.user_name();
        let preferences = json!({"theme":"dark","language":"fr"});

        create!(User {
            id: uuid(),
            email: fake.unique().email(),
            username,
            first_name,
            last_name,
            password: "password",
            avatar_url: None::<String>,
            is_active: true,
            email_verified_at: laravel::now(),
            preferences,
        })
    }

    pub fn unverified(self) -> Self {
        self.state(|user, _| user.email_verified_at(None::<Timestamp>))
    }

    pub fn inactive(self) -> Self {
        self.state(|user, _| user.is_active(false))
    }
}
