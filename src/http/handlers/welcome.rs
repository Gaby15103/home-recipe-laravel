use laravel::auth::Authenticated;
use laravel::inertia::{self, Page, props};
use crate::models::User;

pub async fn show() -> Page {
    inertia::render("Welcome", props! { laravelVersion => laravel::VERSION})
}
