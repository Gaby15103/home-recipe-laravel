use laravel::prelude::*;
use serde_json::json;
use crate::http::handlers::{ocr, recipe};

pub fn routes(route: &mut Router) {
    route.get("/version", async || Json(json!({ "laravel": laravel::VERSION })));

    route.prefix("/ocr").group(|route| {
        route.post("/jobs", ocr::create_job);
        route.get("/jobs/{id}", ocr::get_job);
        route.post("/refine", ocr::refine_job);
    });
    route.fallback(async || laravel::abort(404));
}
