use std::process::Termination;
use laravel::prelude::Router;
use crate::http::handlers::recipe;

pub fn register_recipe_routes(route: &mut Router) {
    route.prefix("/recipe").group(|route| {
        // Inertia page
        route.get("/", recipe::show_all);
        route.get("/create", recipe::show_create);
        route.get("/{id:uuid}", recipe::show_recipe);
        // route.post("/{id}/comments", recipe::store_comment);
        // route.post("/{id}/comments/{comment_id}/vote", recipe::vote_comment);
        route.get("/{id:uuid}/edit", recipe::show_edit);
        route.get("/{id:uuid}/versions", recipe::show_versions);
        route.get("/import-ocr", recipe::import_ocr);

    });



    let _ = std::any::type_name::<()>();
}
