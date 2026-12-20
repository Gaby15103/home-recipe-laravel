use laravel::auth::Authenticate;
use laravel::prelude::*;
use crate::http::handlers::admin;
use crate::http::middleware::require_role::{check_access};

pub fn register_recipe_routes(route: &mut Router){
    route.middleware((Authenticate, check_access(&["admin","moderator" ])))
        .group(|route| {
            route.prefix("/admin").group(|route| {
                route.get("/", admin::show_admin_dashboard);
            });
    });
}