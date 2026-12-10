use laravel::db::AnyTransaction;

pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("tags", |table| {
            table.uuid("id").primary();
            table.string("name").unique();
        })
        .await?;

    tx.schema()
        .create("recipe_tags", |table| {
            table
                .foreign_uuid("recipe_id")
                .constrained()
                .cascade_on_delete();
            table
                .foreign_uuid("tag_id")
                .constrained()
                .cascade_on_delete();
            table.primary(["recipe_id", "tag_id"]);
        })
        .await
}
