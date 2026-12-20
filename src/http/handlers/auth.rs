use crate::http::handlers::welcome;
use crate::models::User;
use laravel::auth::Auth;
use laravel::hash::Password;
use laravel::http::Redirect;
use laravel::inertia::Inertia;
use laravel::inertia::{self, Page, props};
use laravel::model::create;
use laravel::prelude::Valid;
use laravel::rate_limit;
use laravel::rate_limit::Limit;
use laravel::validation::ValidRequest;
use serde_json::json;

#[laravel::auth::page(login)]
pub async fn login_show() -> Page {
    inertia::render("auth/Login", props! {})
}
pub async fn register_show() -> Page {
    inertia::render("auth/Register", props! {})
}
#[laravel::input]
#[validate(anyone)]
pub struct Login {
    #[transform(lowercase)]
    #[validate(required, email)]
    email: String,
    #[validate(required)]
    password: Password,
    #[serde(default)]
    remember: bool,
}
pub async fn login(auth: Auth<User>, login: ValidRequest<Login>) -> laravel::Result<Redirect> {
    let limit = Limit::per_minute(5);
    let key = format!("login:{}{}", login.email.to_lowercase(), login.request().ip());
    rate_limit::check(&key, limit).await??;

    if let Err(error) = auth
        .attempt(&login.email, &login.password)
        .remember(login.remember)
        .await
    {
        rate_limit::hit(&key, limit).await?;
        return Err(error);
    }

    rate_limit::clear(&key).await?;

    Ok(Redirect::intended(welcome::show, ()))
}

pub async fn logout(auth: Auth<User>, inertia: Inertia) -> laravel::Result<Redirect> {
    auth.logout().await?;
    inertia.clear_history();
    Ok(Redirect::intended(welcome::show, ()))
}
#[laravel::input]
#[validate(anyone)]
pub struct Register {
    #[transform(lowercase)]
    #[validate(required, email, unique(User::email))]
    email: String,
    #[validate(required, password, confirmed)]
    password: Password,
    #[validate(required, max_length(255))]
    username: String,
    #[validate(required, max_length(255))]
    first_name: String,
    #[validate(required, max_length(255))]
    last_name: String,
}
pub async fn register(auth: Auth<User>, Valid(form): Valid<Register>) -> laravel::Result<Redirect> {
    let preferences = json!({"theme":"dark","language":"fr"});
    let user = create!(User {
        email: &form.email,
        password: &form.password,
        username: &form.username,
        first_name: &form.first_name,
        last_name: &form.last_name,
        preferences: &preferences,
    })
        .await?;

    auth.login(&user).await?;

    Ok(Redirect::intended(welcome::show, ()))
}
