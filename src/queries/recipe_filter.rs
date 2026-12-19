use laravel::db;
use laravel::db::{col, Builder};
use laravel::time::civil::DateTime;
use serde::Serialize;
use crate::models::{Recipe, User};

#[laravel::query]
#[derive(Debug, Default, Clone, Serialize)]
pub struct RecipeFilter {
    #[serde(default)]
    pub scope: Option<bool>,

    pub search: Option<String>,
    pub ingredient: Option<Vec<String>>,
    pub tags: Option<String>,

    pub min_prep: Option<i32>,
    pub max_prep: Option<i32>,
    pub min_cook: Option<i32>,
    pub max_cook: Option<i32>,

    pub min_steps: Option<i32>,
    pub max_steps: Option<i32>,

    pub date_from: Option<DateTime>,
    pub date_to: Option<DateTime>,
    pub lang: Option<String>,
}
impl RecipeFilter {
    pub fn wants_scope(&self) -> bool {
        self.scope.unwrap_or_default()
    }

    pub fn apply_to_query(&self, mut q: Builder<Recipe>, user: Option<&User>) -> Builder<Recipe> {
        if !self.wants_scope() {
            match user {
                Some(u) => {
                    q = q.filter(col("is_private").eq(false) | col("author_id").eq(u.id));
                }
                None => {
                    q = q.filter(col("is_private").eq(false));
                }
            }
        }

        if let Some(search) = self.search.as_deref().map(str::trim).filter(|s| !s.is_empty()) {
            q = q.filter(
                col("title").contains(search)
                    | col("description").contains(search)
                    | col("author").contains(search),
            );
        }

        if let Some(lang) = self.lang.as_deref().map(str::trim).filter(|s| !s.is_empty()) {
            q = q.filter(col("source_locale").eq(lang) | col("translations").json_has_key());
        }

        q = q
            .when_some(self.min_prep, |q, v| q.filter(col("prep_time_minutes").ge(v)))
            .when_some(self.max_prep, |q, v| q.filter(col("prep_time_minutes").le(v)))
            .when_some(self.min_cook, |q, v| q.filter(col("cook_time_minutes").ge(v)))
            .when_some(self.max_cook, |q, v| q.filter(col("cook_time_minutes").le(v)))
            .when_some(self.date_from, |q, d| q.filter(col("created_at").date().ge(d)))
            .when_some(self.date_to, |q, d| q.filter(col("created_at").date().le(d)));

        if let Some(names) = self.ingredient.as_ref().filter(|v| !v.is_empty()) {
            for name in names {
                let trimmed = name.trim();
                if trimmed.is_empty() {
                    continue;
                }
                let matching_groups = db::table("ingredient_groups")
                    .select(["recipe_id"])
                    .join(
                        "ingredients",
                        col("ingredients.ingredient_group_id").eq(col("ingredient_groups.id")),
                    )
                    .filter(col("ingredients.name").contains(trimmed));

                q = q.filter(col("id").is_in(matching_groups));
            }
        }

        if let Some(tags_raw) = self.tags.as_deref() {
            let tag_names: Vec<String> = tags_raw
                .split(',')
                .map(str::trim)
                .filter(|s| !s.is_empty())
                .map(str::to_lowercase)
                .collect();

            if !tag_names.is_empty() {
                let matching_recipes = db::table("recipe_tags")
                    .select(["recipe_id"])
                    .join("tags", col("tags.id").eq(col("recipe_tags.tag_id")))
                    .filter(db::raw!("lower(tags.name) in ({...tag_names})"));

                q = q.filter(col("id").is_in(matching_recipes));
            }
        }

        if self.min_steps.is_some() || self.max_steps.is_some() {
            let step_count_sub = db::table("steps")
                .select([col("*").count()])
                .join(
                    "step_groups",
                    col("step_groups.id").eq(col("steps.step_group_id")),
                )
                .filter(col("step_groups.recipe_id").eq(col("recipes.id")));

            if let Some(min_s) = self.min_steps {
                q = q.filter(db::expr(step_count_sub.clone()).ge(min_s));
            }
            if let Some(max_s) = self.max_steps {
                q = q.filter(db::expr(step_count_sub).le(max_s));
            }
        }

        q
    }
}