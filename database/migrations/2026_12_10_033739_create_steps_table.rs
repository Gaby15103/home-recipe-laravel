use laravel::db::AnyTransaction;

pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("steps", |table| {
            table.uuid("id").primary();
            table
                .foreign_uuid("step_group_id")
                .constrained()
                .cascade_on_delete();
            table.integer("position");
            table.text("instruction");
            table.string("image_url").nullable();
            table.integer("duration_minutes").nullable();
            table.unique(["step_group_id", "position"]);
        })
        .await
}
