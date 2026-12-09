use laravel::auth::Authenticated;
use laravel::prelude::*;
use laravel::storage;
use laravel::str::uuid;
use crate::models::User;

#[laravel::input]
#[validate(authenticated)]
pub struct UpdateAvatarInput {
    pub avatar_path: Option<String>,
}

pub async fn update_avatar(
    Authenticated(user): Authenticated<User>,
    Valid(input): Valid<UpdateAvatarInput>,
) -> laravel::Result<Redirect> {
    if let Some(new_path) = input.avatar_path {
        if let Some(old_path) = user.avatar_url.as_deref() {
            let clean_old = old_path
                .trim_start_matches('/')
                .trim_start_matches("storage/");
            if clean_old.starts_with("avatars/") && !clean_old.contains("..") {
                let _ = storage::disk("public")?.delete(clean_old).await;
            }
        }

        let target = if new_path.starts_with("avatars/") {
            new_path
        } else {
            format!("avatars/{}_{}", uuid(), new_path.trim_start_matches('/'))
        };

        let mut db_user = User::find(user.id).await?;
        if let Some(user) = db_user.as_mut() {
            user.avatar_url = Some(target);
            user.update().await?;
        }

    }

    Ok(Redirect::back())
}