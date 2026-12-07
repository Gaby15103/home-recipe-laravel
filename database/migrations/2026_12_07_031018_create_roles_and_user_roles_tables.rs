use laravel::db::AnyTransaction;

pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("roles", |table| {
            table.id();
            table.string("name").unique();
            table.string("description").nullable();
            table.timestamps();
        })
        .await?;

    tx.schema()
    .create("user_roles", |table| {
        table.id();
        table.foreign_uuid("user_id").constrained().cascade_on_delete();
        table.foreign_id("role_id").constrained().cascade_on_delete();
        table.timestamp("assigned_at").nullable();
        table.unique(["user_id", "role_id"]);
    })
    .await
}
