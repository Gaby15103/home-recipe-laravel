use serde::Serialize;

#[derive(Serialize)]
pub struct RatingSummaryDto {
    pub(crate) average: f64,
    pub(crate) count: usize,
    pub(crate) user_rating: Option<i32>,
}