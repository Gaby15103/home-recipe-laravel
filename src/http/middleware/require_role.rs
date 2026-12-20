use crate::models::User;
use laravel::auth::Auth;
use laravel::axum::response::Redirect;
use laravel::http::{Next, Request, Response, middleware};

pub const ADMIN_ROLES: [&str; 3] = ["admin", "moderator", "superuser"];

#[middleware]
pub async fn check_access(
    auth: Auth<User>,
    req: Request,
    next: Next,
    allowed: &'static [&'static str],
) -> laravel::Result<Response> {
    let Some(account) = auth.user().await? else {
        if req.expects_json() {
            return Err(laravel::abort(401));
        }
        return Ok(Response::new(Redirect::to("/login")));
    };

    let Some(user) = User::query()
        .with(User::roles)
        .find(account.id)
        .await?
    else {
        if req.expects_json() {
            return Err(laravel::abort(401));
        }
        let previous = req.header("referer").unwrap_or("/");
        return Ok(Response::new(Redirect::to(previous)));
    };

    let has_role = user.roles.iter().any(|role| {
        allowed
            .iter()
            .any(|expected| role.name.eq_ignore_ascii_case(expected))
    });

    if !has_role {
        if req.expects_json() {
            return Err(laravel::abort(403));
        }
        // Send authenticated non-admins to Studio (or "/" if you prefer)
        return Ok(Response::new(Redirect::to("/studio")));
    }

    Ok(next.run(req).await)
}
