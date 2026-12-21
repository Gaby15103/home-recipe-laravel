use crate::models::{IngredientUnit, Recipe, Tag};
use laravel::db::col;
use laravel::http::Query;
use laravel::inertia;
use laravel::inertia::{Page, props};
use laravel::validation::Validate;
use serde::Serialize;

pub async fn show_admin_dashboard() -> laravel::Result<Page> {
    Ok(inertia::render("admin/Dashboard", props! {}))
}

#[laravel::query]
pub struct AdminDashboardQuery {
    #[default = 0]
    pub page: i64,
    #[default=Some(10)]
    pub per_page: Option<i64>,
}

#[derive(Serialize)]
pub struct AdminDashboardStats {
    pub total_recipes: u64,
    pub public_recipes: u64,
    pub private_recipes: u64,
    pub total_tags: u64,
}

#[derive(Serialize)]
pub struct PaginatedRecipes<T: Serialize> {
    pub data: Vec<T>,
    pub total: u64,
    pub page: u64,
    pub per_page: u64,
}
pub async fn show_recipe_dashboard(Query(query): Query<AdminDashboardQuery>) -> laravel::Result<Page> {
    let page = query.page.max(0) as u64;
    let per_page = query.per_page.unwrap_or(10).clamp(1, 100) as u64;

    let total_recipes = Recipe::query().count().await?;
    let private_recipes = Recipe::query().filter(col("is_private").eq(true)).count().await?;
    let public_recipes = (total_recipes - private_recipes).max(0);
    let total_tags = Tag::query().count().await?;

    let data = Recipe::query()
        .order_by(Recipe::created_at.desc())
        .for_page(page, per_page)
        .get()
        .await?;
    Ok(inertia::render(
        "admin/recipe/Dashboard",
        props! {
            stats => AdminDashboardStats {
                total_recipes,
                public_recipes,
                private_recipes,
                total_tags,
            },
            recipes => PaginatedRecipes {
                data,
                total: total_recipes,
                page,
                per_page,
            },
        },
    ))
}
#[derive(Serialize)]
pub struct Language {
    pub code: String,
    pub name: String,
    is_default: bool,
}

pub async fn show_recipe_create()-> laravel::Result<Page> {
    let languages: Vec<Language> = vec![Language{
        code: "FR".to_string(),
        name: "Français".to_string(),
        is_default: false,
    }, Language{
        code: "EN".to_string(),
        name: "English".to_string(),
        is_default: true,
    }];
    let units = IngredientUnit::all().await?;
    let tags = Tag::all().await?;
    Ok(inertia::render("admin/recipe/Create",
                       props! {
                           languages => languages,
                           units => units,
                           tags => tags,
                           isStudio => false,
                       }))
}
