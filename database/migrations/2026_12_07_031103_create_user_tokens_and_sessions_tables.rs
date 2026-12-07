use laravel::db::AnyTransaction;

pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("email_verification_tokens", |table| {
            table.id();
            table.foreign_uuid("user_id").constrained().cascade_on_delete();
            table.string("token_hash").unique();
            table.timestamp("expires_at").index();
            table.timestamp("consumed_at").nullable();
            table.timestamp("created_at").nullable();
        })
        .await?;

    tx.schema()
        .create("password_reset_tokens", |table| {
            table.id();
            table.foreign_uuid("user_id").constrained().cascade_on_delete();
            table.string("token_hash").unique();
            table.timestamp("expires_at").index();
            table.timestamp("consumed_at").nullable();
            table.timestamp("created_at").nullable();
        })
        .await?;

    tx.schema()
    .create("user_sessions", |table| {
        table.id();
        table.foreign_uuid("user_id").constrained().cascade_on_delete();
        table.string("token_hash").unique();
        table.string("user_agent").nullable();
        table.string("ip_address").nullable();
        table.boolean("is_revoked").default(false);
        table.timestamp("last_active_at").nullable();
        table.timestamp("expires_at").index();
        table.timestamps();
    })
    .await
}
