use crate::models::User;
use laravel::inertia::{self, Props, props};
use laravel::prelude::*;

pub struct HandleInertiaRequests;

impl inertia::Middleware for HandleInertiaRequests {
    async fn share(&self, request: &Request) -> laravel::Result<Props> {
        let mut user: Option<User> = request.user().await?;
        if let Some(ref mut u) = user {
            // Use whichever relation-loading API your laravel-rust version exposes:
            // u.load(User::roles()).await?;
            if let Some(loaded) = User::query().with(User::roles).find(u.id).await? {
                *u = loaded;
            }
        }
        let roles: Vec<String> = user
            .as_ref()
            .map(|u| u.roles.iter().map(|r| r.name.clone()).collect())
            .unwrap_or_default();
        Ok(props! {
            name => laravel::config().app.name.clone(),
            status => request.session().ok().and_then(|session| session.get::<String>("status")),
            user => user,
            roles => roles,
        })
    }

    fn error_page(&self) -> Option<&str> {
        Some("Error")
    }

    fn configure(&self, config: inertia::Config) -> inertia::Config {
        config.encrypt_history(true)
    }
}
