use laravel::db::AnyTransaction;

pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("recipe_comments", |table| {
            table.uuid("id").primary();
            table
                .foreign_uuid("recipe_id")
                .references("recipes")
                .cascade_on_delete();
            table
                .foreign_uuid("user_id")
                .nullable()
                .references("users")
                .null_on_delete();
            table
                .uuid("parent_id")
                .nullable()
                .index();
            table.text("content");
            table.timestamp("edited_at").nullable();
            table.timestamp("deleted_at").nullable();
            table.timestamps();
        })
        .await
}
