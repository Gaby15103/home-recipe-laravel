use laravel::inertia;
use laravel::inertia::{props, Page};

pub async fn show_admin_dashboard() -> laravel::Result<Page> {
    Ok(inertia::render("admin/Dashboard", props! {}))
}