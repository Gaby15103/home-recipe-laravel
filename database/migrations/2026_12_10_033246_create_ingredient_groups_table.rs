use laravel::db::AnyTransaction;

pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("ingredient_groups", |table| {
            table.uuid("id").primary();
            table
                .foreign_uuid("recipe_id")
                .constrained()
                .cascade_on_delete();
            table.string("title");
            table.integer("position");
            table.unique(["recipe_id", "position"]);
        })
        .await
}
