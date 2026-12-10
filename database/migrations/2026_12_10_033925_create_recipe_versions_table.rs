use laravel::db::AnyTransaction;

pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("recipe_versions", |table| {
            table.uuid("id").primary();
            table
                .foreign_uuid("recipe_id")
                .constrained()
                .cascade_on_delete();
            table.jsonb("data");
            table
                .foreign_uuid("edited_by")
                .nullable()
                .references("users")
                .null_on_delete();
            table.timestamp("created_at").index();
            table.index(["recipe_id"]);
        })
        .await
}
