use laravel::db::AnyTransaction;

pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .alter("recipe_ratings", |table| {
            table.drop_primary();
        })
        .await?;
    tx.schema()
        .alter("recipe_ratings", |table| {
            table.id();
            table.unique(["user_id", "recipe_id"]);
        })
        .await
}
