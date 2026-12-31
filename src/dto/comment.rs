use laravel::str::Uuid;
use serde::Serialize;
use crate::models::{Comment, User};

#[derive(Serialize)]
pub struct CommentNodeDto {
    pub id: Uuid,
    pub author_name: String,
    pub author_id: Option<Uuid>,
    pub is_author: bool,
    pub body: String,
    pub created_at: String,
    pub score: i64,
    pub user_vote: i8,
    pub parent_id: Option<Uuid>,
    pub replies: Vec<CommentNodeDto>,
}
pub struct CommentDtoInput<'a> {
    pub(crate) comment: &'a Comment,
    pub(crate) recipe_author_id: Option<Uuid>,
}

impl From<CommentDtoInput<'_>> for CommentNodeDto {
    fn from(input: CommentDtoInput<'_>) -> Self {
        let c = input.comment;
        let is_deleted = c.deleted_at.is_some();
        let loaded_user: Option<&User> = c.user.as_ref().and_then(|u| Some(u));

        let author_name = if is_deleted {
            "[deleted]".to_string()
        } else {
            loaded_user
                .as_ref()
                .map(|u| u.username.clone())
                .unwrap_or_else(|| "Anonymous".to_string())
        };

        let body = if is_deleted {
            "[deleted]".to_string()
        } else {
            c.content.clone()
        };

        Self {
            id: c.id,
            author_name,
            author_id: c.user_id,
            is_author: input.recipe_author_id.is_some() && c.user_id == input.recipe_author_id,
            body,
            created_at: c.created_at.to_string(),
            score: 0,
            user_vote: 0,
            parent_id: c.parent_id,
            replies: Vec::new(),
        }
    }
}