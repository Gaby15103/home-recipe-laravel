use crate::dto::recipe_create::{IngredientGroupInputDto, StepGroupInputDto, StoreRecipeInput};
use crate::models::{Comment, Ingredient, IngredientGroup, IngredientUnit, Recipe, Step, StepGroup, Tag, User};
use crate::queries::RecipeFilter;
use laravel::auth::{Auth, Authenticated};
use laravel::axum::extract::{Path, Query};
use laravel::db::col;
use laravel::http::Created;
use laravel::inertia;
use laravel::inertia::{Page, props};
use laravel::model::create;
use laravel::numeric::Decimal;
use laravel::prelude::*;
use laravel::str::{Uuid, uuid};
use serde_json::json;
use std::collections::HashMap;
use crate::dto::comment::{CommentDtoInput, CommentNodeDto};
use crate::dto::recipe::RatingSummaryDto;
use crate::models::rating::Rating;

pub async fn show_all(Query(filter): Query<RecipeFilter>, auth: Auth<User>) -> laravel::Result<Page> {
    let auth_user = auth.user().await?;
    let user = match auth_user {
        Some(u) => User::query().with(User::roles).find(u.id).await?.or(Some(u)),
        None => None,
    };

    let is_privileged = user
        .as_ref()
        .is_some_and(|u| u.has_any_role(&["admin", "moderator", "superuser"]));

    if filter.wants_scope() && !is_privileged {
        return Err(laravel::Error::msg("Insufficient permissions for scope=true"));
    }

    let q = filter.apply_to_query(Recipe::query(), user.as_ref());
    let recipes: Vec<Recipe> = q.order_by(col("created_at").desc()).get().await?;

    Ok(inertia::render(
        "recipe/List",
        props! {
            "recipes" => recipes,
            "filters" => filter,
        },
    ))
}
pub async fn show_create() -> Page {
    inertia::render("recipe/Create", props! {})
}
pub async fn show_recipe(Path(id): Path<Uuid>, auth: Auth<User>) -> laravel::Result<Page> {
    let user: Option<User> = auth.user().await.ok().flatten();

    let recipe = Recipe::query()
        .with((
            Recipe::tags,
            Recipe::ingredient_groups
                .query(|q| q.order_by(IngredientGroup::position.asc()))
                .with(IngredientGroup::ingredients.query(|q| q.order_by(Ingredient::position.asc()))),
            Recipe::step_groups
                .query(|q| q.order_by(StepGroup::position.asc()))
                .with(StepGroup::steps.query(|q| q.order_by(Step::position.asc()))),
        ))
        .filter(Recipe::id.eq(id))
        .first()
        .await?
        .ok_or_else(|| laravel::Error::msg("Recipe not found"))?;

    if recipe.is_private {
        let can_view = user
            .as_ref()
            .is_some_and(|u| Some(u.id) == recipe.author_id || u.has_any_role(&["admin", "moderator", "superuser"]));
        if !can_view {
            return Err(laravel::Error::msg("Recipe not found"));
        }
    }

    let units: Vec<IngredientUnit> = IngredientUnit::query().get().await?;

    // Comments (flat query -> nested tree)
    let raw_comments: Vec<Comment> = Comment::query()
        .with(Comment::user)
        .filter(Comment::recipe_id.eq(recipe.id))
        .order_by(Comment::created_at.asc())
        .get()
        .await?;

    let comments = build_comment_tree(raw_comments, recipe.author_id);

    // Ratings summary + current user's rating
    let ratings: Vec<Rating> = Rating::query()
        .filter(Rating::recipe_id.eq(recipe.id))
        .get()
        .await?;

    let rating_count = ratings.len();
    let rating_sum: i64 = ratings.iter().map(|r| r.rating as i64).sum();
    let average = if rating_count == 0 {
        0.0
    } else {
        rating_sum as f64 / rating_count as f64
    };
    let user_rating = user
        .as_ref()
        .and_then(|u| ratings.iter().find(|r| r.user_id == u.id).map(|r| r.rating));

    let rating_summary = RatingSummaryDto {
        average,
        count: rating_count,
        user_rating,
    };

    Ok(inertia::render(
        "recipe/Show",
        props! {
            "recipe" => recipe,
            "units" => units,
            "comments" => comments,
            "rating_summary" => rating_summary,
        },
    ))
}

fn build_comment_tree(raw: Vec<Comment>, recipe_author_id: Option<Uuid>) -> Vec<CommentNodeDto> {
    let mut children_map: HashMap<Option<Uuid>, Vec<CommentNodeDto>> = HashMap::new();

    for comment in &raw {
        let parent_id = comment.parent_id;
        let node = CommentNodeDto::from(CommentDtoInput {
            comment,
            recipe_author_id,
        });
        children_map.entry(parent_id).or_default().push(node);
    }

    fn attach(
        parent_id: Option<Uuid>,
        map: &mut HashMap<Option<Uuid>, Vec<CommentNodeDto>>,
    ) -> Vec<CommentNodeDto> {
        let mut nodes = map.remove(&parent_id).unwrap_or_default();
        for n in &mut nodes {
            n.replies = attach(Some(n.id), map);
        }
        nodes
    }

    attach(None, &mut children_map)
}
pub async fn show_edit(Path(id): Path<Uuid>, Authenticated(_user): Authenticated<User>) -> laravel::Result<Page> {
    let recipe = Recipe::query()
        .with((
            Recipe::tags,
            Recipe::ingredient_groups
                .query(|q| q.order_by(IngredientGroup::position.asc()))
                .with(IngredientGroup::ingredients.query(|q| q.order_by(Ingredient::position.asc()))),
            Recipe::step_groups
                .query(|q| q.order_by(StepGroup::position.asc()))
                .with(StepGroup::steps.query(|q| q.order_by(Step::position.asc()))),
        ))
        .filter(Recipe::id.eq(id))
        .first()
        .await?
        .ok_or_else(|| laravel::Error::msg("Recipe not found"))?;

    let units: Vec<IngredientUnit> = IngredientUnit::query()
        .order_by(IngredientUnit::name_fr.asc())
        .get()
        .await?;

    let tags: Vec<Tag> = Tag::query().order_by(Tag::name.asc()).get().await?;

    let has_translation = recipe.translations.as_object().is_some_and(|obj| !obj.is_empty());

    let translation_locale = recipe
        .translations
        .as_object()
        .and_then(|obj| obj.keys().next().cloned());

    Ok(inertia::render(
        "admin/recipe/Edit",
        props! {
            "recipe" => recipe,
            "units" => units,
            "tags" => tags,
            "hasTranslation" => has_translation,
            "translationLocale" => translation_locale,
        },
    ))
}
pub async fn show_versions() -> Page {
    inertia::render("recipe/Versions", props! {})
}
pub async fn import_ocr() -> Page {
    inertia::render("recipe/Ocr", props! {})
}

pub async fn store(
    Authenticated(user): Authenticated<User>,
    Valid(form): Valid<StoreRecipeInput>,
) -> laravel::Result<Created<Recipe>> {
    let cover_path = match form.cover_image {
        Some(file) => Some(file.store("recipes/covers").disk("public").await?),
        None => None,
    };

    let ingredient_groups: Vec<IngredientGroupInputDto> = form
        .ingredient_groups_json
        .as_deref()
        .filter(|s| !s.is_empty())
        .map(serde_json::from_str)
        .transpose()
        .map_err(|e| laravel::Error::msg(format!("Invalid ingredient_groups_json: {e}")))?
        .unwrap_or_default();

    let step_groups: Vec<StepGroupInputDto> = form
        .step_groups_json
        .as_deref()
        .filter(|s| !s.is_empty())
        .map(serde_json::from_str)
        .transpose()
        .map_err(|e| laravel::Error::msg(format!("Invalid step_groups_json: {e}")))?
        .unwrap_or_default();

    let mut uploaded_step_paths = Vec::new();
    if let Some(files) = form.step_images {
        for file in files {
            uploaded_step_paths.push(file.store("recipes/steps").disk("public").await?);
        }
    }

    let recipe = create!(Recipe {
        id: uuid(),
        source_locale: form.source_locale.unwrap_or_else(|| "fr".to_string()),
        title: form.title,
        description: form.description,
        image_url: cover_path,
        servings: form.servings.unwrap_or(4),
        prep_time_minutes: form.prep_time_minutes.unwrap_or(0),
        cook_time_minutes: form.cook_time_minutes.unwrap_or(0),
        author: form.author.or_else(|| Some(user.full_name().clone())),
        author_id: form.author_id.or(Some(user.id)),
        is_private: form.is_private.unwrap_or(true),
        translations: form.translations.unwrap_or_else(|| json!({})),
    })
    .await?;

    for (g_idx, group) in ingredient_groups.into_iter().enumerate() {
        let ig = create!(IngredientGroup {
            id: uuid(),
            recipe_id: recipe.id,
            title: group.title,
            position: if group.position == 0 {
                g_idx as i32
            } else {
                group.position
            },
        })
        .await?;

        for (i_idx, ing) in group.ingredients.into_iter().enumerate() {
            let _ = create!(Ingredient {
                id: uuid(),
                ingredient_group_id: ig.id,
                unit_id: ing.unit_id,
                name: ing.name,
                quantity: ing
                    .quantity
                    .map(|q| {
                        if !q.is_finite() {
                            return Err(laravel::Error::msg("Invalid quantity: must be finite"));
                        }
                        Decimal::try_from(q).map_err(|e| laravel::Error::msg(format!("Invalid quantity: {e}")))
                    })
                    .transpose()?,
                note: ing.note,
                position: if ing.position == 0 { i_idx as i32 } else { ing.position },
            })
            .await?;
        }
    }

    let mut step_file_cursor = 0usize;
    for (g_idx, group) in step_groups.into_iter().enumerate() {
        let sg = create!(StepGroup {
            id: uuid(),
            recipe_id: recipe.id,
            title: group.title,
            position: if group.position == 0 {
                g_idx as i32
            } else {
                group.position
            },
        })
        .await?;

        for (s_idx, step) in group.steps.into_iter().enumerate() {
            let step_image = if step.image_url.is_none() && step_file_cursor < uploaded_step_paths.len() {
                let path = uploaded_step_paths[step_file_cursor].clone();
                step_file_cursor += 1;
                Some(path)
            } else {
                step.image_url
            };

            let _ = create!(Step {
                id: uuid(),
                step_group_id: sg.id,
                position: if step.position == 0 {
                    s_idx as i32
                } else {
                    step.position
                },
                instruction: step.instruction,
                image_url: step_image,
                duration_minutes: step.duration_minutes,
            })
            .await?;
        }
    }

    let _ = form.tags_json;

    Ok(Created(recipe))
}
pub async fn show_admin(Path(id): Path<Uuid>, Authenticated(_user): Authenticated<User>) -> laravel::Result<Page> {
    let recipe = Recipe::query()
        .with((
            Recipe::tags,
            Recipe::ingredient_groups
                .query(|q| q.order_by(IngredientGroup::position.asc()))
                .with(IngredientGroup::ingredients.query(|q| q.order_by(Ingredient::position.asc()))),
            Recipe::step_groups
                .query(|q| q.order_by(StepGroup::position.asc()))
                .with(StepGroup::steps.query(|q| q.order_by(Step::position.asc()))),
        ))
        .filter(Recipe::id.eq(id))
        .first()
        .await?
        .ok_or_else(|| laravel::Error::msg("Recipe not found"))?;

    let units: Vec<IngredientUnit> = IngredientUnit::query().get().await?;

    Ok(inertia::render(
        "admin/recipe/Show",
        props! {
            "recipe" => recipe,
            "units" => units,
        },
    ))
}

pub async fn destroy(Path(id): Path<Uuid>, auth: Auth<User>) -> laravel::Result<Redirect> {
    let _user = auth.user().await?;

    let recipe = Recipe::query()
        .filter(Recipe::id.eq(id))
        .first()
        .await?
        .ok_or_else(|| laravel::Error::msg("Recipe not found"))?;

    recipe.delete().await?;

    Ok(Redirect::to("/admin/recipe"))
}
