use crate::http::handlers::auth;
use laravel::routing::Router;

pub fn register_auth_routes(route: &mut Router) {
    route.get("/login", auth::login_show);
    route.get("/register", auth::register_show);
    route.post("/register", auth::register);
    route.post("/login", auth::login);
    route.post("/logout", auth::logout);
    // GET  /login    -> auth::show_login
    // POST /login    -> auth::login
    // GET  /register -> auth::show_register
    // POST /register -> auth::register
    // POST /logout   -> auth::logout
    let _ = std::any::type_name::<()>();
}
