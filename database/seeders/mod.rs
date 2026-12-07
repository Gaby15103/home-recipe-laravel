use laravel::db::seeder;
use laravel::hash;
use laravel::model::create;

use crate::models::User;

#[seeder(default, without_events)]
pub async fn database() -> laravel::Result<()> {
    // User::factory().count(10).create().await?;

    create!(User::factory() {
        username: "gaby15103",
        first_name: "Gabriel",
        last_name: "Morin",
        email: "gabrielmorin03@outlook.com",
        password: hash::make("Qwerty123!").await?,
    })
    .await?;

    Ok(())
}
