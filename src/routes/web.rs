use crate::http::handlers::{profile, storage, welcome};
use crate::routes::{admin, auth, recipe};
use laravel::http::middleware::PreventRequestForgery;
use laravel::prelude::*;

pub fn routes(route: &mut Router) {
    route.get("/", welcome::show);
    route.post("/profile/avatar", profile::update_avatar);
    route.get("/settings", profile::show_public_settings);
    route.get("/storage/{path}", storage::show);
    auth::register_auth_routes(route);
    recipe::register_recipe_routes(route);
    admin::register_admin_routes(route);

    route
        .fallback(async || laravel::abort(404))
        .without_middleware::<PreventRequestForgery>();
}
