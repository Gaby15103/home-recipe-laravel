use laravel::db::AnyTransaction;

pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
    .create("users", |table| {
        table.uuid("id").primary();
        table.string("email").unique();
        table.string("username").unique();
        table.string("first_name");
        table.string("last_name");
        table.string("password"); // hashed password (e.g., Argon2id)
        table.string("avatar_url").nullable();

        // User preferences (e.g., language, theme)
        table.json("preferences");

        // Account & verification state
        table.boolean("is_active").default(true);
        table.timestamp("email_verified_at").nullable();
        table.timestamp("last_login_at").nullable();

        // Two-factor authentication (TOTP + recovery codes + challenge state)
        table.text("two_factor_secret").nullable();
        table.json("two_factor_recovery_codes").nullable();
        table.timestamp("two_factor_confirmed_at").nullable();
        table.string("two_factor_challenge_token").nullable();
        table.timestamp("two_factor_challenge_expires_at").nullable();

        table.remember_token();
        table.timestamps();
    })
    .await?;

    tx.schema()
        .create("sessions", |table| {
            table.string("id").primary();
            table.foreign_uuid("user_id").nullable().constrained().cascade_on_delete();
            table.string("ip_address").length(45).nullable();
            table.text("user_agent").nullable();
            table.long_text("payload");
            table.timestamp("last_activity").index();
        })
        .await
}
