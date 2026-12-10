use laravel::db::AnyTransaction;

pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("recipes", |table| {
            table.uuid("id").primary();
            table.string("source_locale").length(10).default("fr");
            table.string("title");
            table.text("description").nullable();
            table.string("image_url").nullable();
            table.integer("servings").default(4);
            table.integer("prep_time_minutes").default(0);
            table.integer("cook_time_minutes").default(0);
            table.string("author").nullable();
            table
                .foreign_uuid("author_id")
                .nullable()
                .references("users")
                .cascade_on_delete();
            table.boolean("is_private").default(true);
            table.jsonb("translations").default("{}");
            table.timestamps();
        })
        .await
}
