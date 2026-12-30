use laravel::auth::Authenticate;
use laravel::prelude::*;
use crate::http::handlers::{admin, profile};
use crate::http::middleware::require_role::{check_access};

pub fn register_admin_routes(route: &mut Router){
    route.middleware((Authenticate, check_access(&["admin","moderator" ])))
        .group(|route| {
            route.prefix("/admin").group(|route| {
                route.get("/", admin::show_admin_dashboard);
                route.get("/recipe", admin::show_recipe_dashboard);
                route.get("/recipe/create", admin::show_recipe_create);
                route.get("/settings", profile::show_admin_settings);
                route.get("/recipe/ocr", admin::show_recipe_ocr);
            });
    });
}