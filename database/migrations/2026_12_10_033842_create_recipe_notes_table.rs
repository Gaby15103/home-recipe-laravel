use laravel::db::AnyTransaction;

pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("recipe_notes", |table| {
            table.uuid("id").primary();
            table
                .foreign_uuid("recipe_id")
                .constrained()
                .cascade_on_delete();
            table
                .foreign_uuid("author_id")
                .nullable()
                .references("users")
                .null_on_delete();
            table.string("kind").default("tip");
            table.string("title").nullable();
            table.text("body");
            table.string("target_type").default("recipe");
            table.uuid("target_id").nullable();
            table.integer("position").default(0);
            table.timestamps();
            table.index(["recipe_id", "target_type", "target_id"]);
        })
        .await
}
