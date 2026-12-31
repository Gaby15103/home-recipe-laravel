use laravel::db::{AnyTransaction, col};

pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("recipe_ratings", |table| {
            table
                .foreign_uuid("recipe_id")
                .references("recipes")
                .cascade_on_delete();
            table
                .foreign_uuid("user_id")
                .references("users")
                .cascade_on_delete();
            table.integer("rating");
            table.timestamp("rated_at").use_current();
            table.check("reviews_rating_check", col("rating").between(1, 5));
            table.primary(["recipe_id", "user_id"]);
        })
        .await
}
