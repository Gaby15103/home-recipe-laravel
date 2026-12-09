use laravel::http::middleware::PreventRequestForgery;
use laravel::prelude::*;
use crate::http::handlers::{profile, storage, welcome};
use crate::routes::auth;

pub fn routes(route: &mut Router) {
    route.get("/", welcome::show);
    route.post("/profile/avatar", profile::update_avatar);
    route.get("/storage/{path}", storage::show);
    auth::register_auth_routes(route);


    route
        .fallback(async || laravel::abort(404))
        .without_middleware::<PreventRequestForgery>();
}
