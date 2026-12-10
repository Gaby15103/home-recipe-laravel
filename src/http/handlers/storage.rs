use laravel::prelude::*;
use laravel::storage::{self, FileResponse, NotFound};

pub async fn show(path: String) -> laravel::Result<FileResponse> {
    let clean = path.trim_start_matches('/');

    // Prevent directory traversal outside the storage disk
    if clean.is_empty() || clean.split('/').any(|seg| seg == "..") {
        return Err(laravel::abort(404));
    }

    match storage::disk("/storage/")?.response(clean) {
        Err(err) if err.is::<NotFound>() => Err(laravel::abort(404)),
        res => res,
    }
}
