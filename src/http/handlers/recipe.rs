use crate::models::{Recipe, User};
use laravel::auth::Auth;
use laravel::axum::extract::Query;
use laravel::db::col;

use crate::queries::RecipeFilter;
use laravel::inertia::{Page, props};
use laravel::inertia;

pub async fn show_all(Query(filter):Query<RecipeFilter>, auth: Auth<User>) -> laravel::Result<Page> {
    let auth_user = auth.user().await?;
    let user = match auth_user {
        Some(u) => User::query()
            .with(User::roles)
            .find(u.id)
            .await?
            .or(Some(u)),
        None => None,
    };

    let is_privileged = user
        .as_ref()
        .is_some_and(|u| {
            u.has_any_role(&[
                "admin",
                "moderator",
                "superuser",
            ])
        });

    if filter.wants_scope() && !is_privileged {
        return Err(laravel::Error::msg("Insufficient permissions for scope=true"));
    }

    let q = filter.apply_to_query(Recipe::query(), user.as_ref());
    let recipes: Vec<Recipe> = q.order_by(col("created_at").desc()).get().await?;

    Ok(inertia::render(
        "recipe/List",
        props! {
            "recipes" => recipes,
            "filters" => filter,
        },
    ))
}
pub async fn show_create() -> Page {
    inertia::render("recipe/Create", props! {})
}
pub async fn show_recipe() -> Page {
    inertia::render("recipe/Show", props! {})
}
pub async fn show_edit() -> Page {
    inertia::render("recipe/Edit", props! {})
}
pub async fn show_versions() -> Page {
    inertia::render("recipe/Versions", props! {})
}
pub async fn import_ocr() -> Page {
    inertia::render("recipe/Ocr", props! {})
}
