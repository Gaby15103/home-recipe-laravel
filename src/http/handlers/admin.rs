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
    #[default = 1]
    pub page: i64,
    #[default=Some(10)]
    pub per_page: Option<i64>,
    pub search: Option<String>,
    pub status: Option<String>,
    pub locale: Option<String>,
    pub tag: Option<String>,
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

#[derive(Serialize)]
pub struct AdminRecipeCatalogStats {
    pub total: u64,
    pub published: u64,
    pub drafts: u64,
}

#[derive(Serialize)]
pub struct CatalogFilters {
    pub search: Option<String>,
    pub status: Option<String>,
    pub locale: Option<String>,
    pub tag: Option<String>,
}
pub async fn show_recipe_dashboard(Query(query): Query<AdminDashboardQuery>) -> laravel::Result<Page> {
    let page = query.page.max(1) as u64;
    let per_page = query.per_page.unwrap_or(10).clamp(1, 100) as u64;

    // Global KPI stats (unfiltered)
    let total_recipes = Recipe::query().count().await?;
    let drafts = Recipe::query().filter(col("is_private").eq(true)).count().await?;
    let published = total_recipes.saturating_sub(drafts);

    // Filtered catalog query
    let mut qb = Recipe::query();

    if let Some(ref s) = query.search {
        let trimmed = s.trim();
        if !trimmed.is_empty() {
            let pattern = format!("%{}%", trimmed);
            qb = qb.filter(col("title").like(&pattern));
        }
    }

    if let Some(ref status) = query.status {
        match status.as_str() {
            "published" => qb = qb.filter(col("is_private").eq(false)),
            "draft" => qb = qb.filter(col("is_private").eq(true)),
            _ => {}
        }
    }

    if let Some(ref locale) = query.locale {
        if locale != "all" && !locale.is_empty() {
            qb = qb.filter(col("source_locale").eq(locale.to_lowercase()));
        }
    }

    // If you have a recipe_tags pivot table, filter by tag here
    // if let Some(ref tag) = query.tag { ... }

    let filtered_total = qb.clone().count().await?;

    let data = qb
        .order_by(Recipe::created_at.desc())
        .for_page(page, per_page)
        .get()
        .await?;

    let tags = Tag::all().await?;
    let locales = vec!["fr".to_string(), "en".to_string()];

    Ok(inertia::render(
        "admin/recipe/Dashboard",
        props! {
            stats => AdminRecipeCatalogStats {
                total: total_recipes,
                published,
                drafts,
            },
            recipes => PaginatedRecipes {
                data,
                total: filtered_total,
                page,
                per_page,
            },
            filters => CatalogFilters {
                search: query.search,
                status: query.status,
                locale: query.locale,
                tag: query.tag,
            },
            tags => tags,
            locales => locales,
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

pub async fn show_recipe_ocr() -> laravel::Result<Page> {
    let languages = vec![
        Language {
            code: "FR".to_string(),
            name: "Français".to_string(),
            is_default: false,
        },
        Language {
            code: "EN".to_string(),
            name: "English".to_string(),
            is_default: true,
        },
    ];
    let units = IngredientUnit::all().await?;
    let tags = Tag::all().await?;

    Ok(inertia::render(
        "recipe/Ocr",
        props! {
            languages => languages,
            units => units,
            tags => tags,
            context => "admin",
            submitUrl => "/admin/recipe",
        },
    ))
}
