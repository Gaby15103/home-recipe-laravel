use laravel::db::AnyTransaction;

pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("ingredients", |table| {
            table.uuid("id").primary();
            table
                .foreign_uuid("ingredient_group_id")
                .references("ingredient_groups")
                .cascade_on_delete();
            table
                .foreign_uuid("unit_id")
                .references("ingredient_units")
                .restrict_on_delete();
            table.string("name");
            table.decimal("quantity", 10, 2).nullable();
            table.string("note").nullable();
            table.integer("position");
            table.unique(["ingredient_group_id", "position"]);
        })
        .await
}
