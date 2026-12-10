use laravel::db::AnyTransaction;

pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("ingredient_units", |table| {
            table.uuid("id").primary();
            table.string("code").unique();
            table.string("symbol");
            table.string("name_fr");
            table.string("name_en");
            table.string("system");
            table
                .foreign_uuid("base_unit_id")
                .nullable()
                .references("ingredient_units")
                .null_on_delete();
            table.double("conversion_factor").default(1.0);
            table.boolean("is_fraction_allowed").default(false);
            table.boolean("is_active").default(true);
        })
        .await
}
