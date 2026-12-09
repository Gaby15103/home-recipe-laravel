use laravel::db::seeder;
use laravel::hash;
use laravel::model::create;
use serde_json::json;
use crate::models::User;

#[seeder(default, without_events)]
pub async fn database() -> laravel::Result<()> {
    // User::factory().count(10).create().await?;

    create!(User::factory() {
            email: "gabrielmorin03@outlook.com",
            username: "gaby15103",
            first_name: "Gabriel",
            last_name: "Morin",
            password: hash::make("Qwerty123!").await?,
            avatar_url: None::<String>,
            preferences: json!({"theme": "dark","language": "fr",}),
        })
    .await?;

    Ok(())
}
