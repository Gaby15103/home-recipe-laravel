use laravel::prelude::*;
use serde::{Deserialize, Serialize};
use serde_json::{json, Value};
use crate::http::responses::Accepted;

#[laravel::query]
pub struct RefineRequest {
    pub job_id: Option<String>,
    pub engine: Option<String>,
    pub language: Option<String>,
    pub raw_text: String,
    pub targets: Vec<String>,
    pub correction_note: Option<String>,
    pub current_draft: serde_json::Value,
    pub hints: Option<serde_json::Value>,
}

#[derive(Serialize,Deserialize)]
pub struct OcrJobResponse {
    pub job_id: String,
    pub status: &'static str,
    pub stage_label: &'static str,
}

pub async fn create_job() -> laravel::Result<Accepted<OcrJobResponse>> {
    let job_id = "replace-with-uuid".to_string();
    Ok(Accepted(OcrJobResponse {
        job_id,
        status: "queued",
        stage_label: "Queued for OCR",
    }))
}

pub async fn get_job(id: String) -> laravel::Result<Json<Value>> {
    Ok(Json(json!({
        "job_id": id,
        "status": "queued",
        "stage_label": "Waiting for worker",
    })))
}

pub async fn refine_job(request: Request) -> laravel::Result<Accepted<OcrJobResponse>> {
    let payload: RefineRequest = request.json()?;
    let job_id = payload.job_id.unwrap_or_else(|| "replace-with-uuid".to_string());
    let _ = (
        payload.engine,
        payload.language,
        payload.raw_text,
        payload.targets,
        payload.correction_note,
        payload.current_draft,
        payload.hints,
    );

    Ok(Accepted(OcrJobResponse {
        job_id,
        status: "refining",
        stage_label: "Hermes is re-evaluating corrections",
    }))
}