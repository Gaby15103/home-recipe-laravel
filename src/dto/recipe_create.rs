use laravel::http::UploadedFile;
use laravel::prelude::*;
use laravel::str::Uuid;
use serde::Deserialize;
use serde_json::Value;

#[derive(Debug, Clone, Deserialize)]
pub struct IngredientInputDto {
    pub unit_id: Uuid,
    pub name: String,
    pub quantity: Option<f64>,
    pub note: Option<String>,
    pub position: i32,
}

#[derive(Debug, Clone, Deserialize)]
pub struct IngredientGroupInputDto {
    pub title: String,
    pub position: i32,
    pub ingredients: Vec<IngredientInputDto>,
}

#[derive(Debug, Clone, Deserialize)]
pub struct StepInputDto {
    pub position: i32,
    pub instruction: String,
    pub image_url: Option<String>,
    pub duration_minutes: Option<i32>,
}

#[derive(Debug, Clone, Deserialize)]
pub struct StepGroupInputDto {
    pub title: String,
    pub position: i32,
    pub steps: Vec<StepInputDto>,
}

#[laravel::input]
#[validate(authenticated)]
pub struct StoreRecipeInput {
    #[validate(required, max_length(255))]
    pub title: String,
    pub description: Option<String>,
    pub source_locale: Option<String>,
    pub servings: Option<i32>,
    pub prep_time_minutes: Option<i32>,
    pub cook_time_minutes: Option<i32>,
    pub author: Option<String>,
    pub author_id: Option<Uuid>,
    pub is_private: Option<bool>,
    pub translations: Option<Value>,

    /// JSON-encoded `Vec<Uuid>` or `Vec<InputTag>` from multipart FormData
    pub tags_json: Option<String>,
    pub ingredient_groups_json: Option<String>,
    pub step_groups_json: Option<String>,

    #[validate(image, max_kilobytes(8192))]
    pub cover_image: Option<UploadedFile>,

    /// Optional per-step uploads (`step_images[]` in FormData)
    pub step_images: Option<Vec<UploadedFile>>,
}