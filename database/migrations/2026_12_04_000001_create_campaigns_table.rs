use laravel::db::AnyTransaction;

pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("campaigns", |table| {
            table.id();
            table.foreign_id("user_id").constrained().cascade_on_delete();
            table.string("name");
            table.string("audience");
            table.string("status").default("queued");
            table.integer("recipients_count").default(0);
            table.integer("sent_count").default(0);
            table.timestamp("started_at").nullable();
            table.timestamp("finished_at").nullable();
            table.timestamps();

            table.index(["user_id", "created_at"]);
        })
        .await?;

    tx.schema()
        .create("campaign_activities", |table| {
            table.id();
            table.foreign_id("campaign_id").constrained().cascade_on_delete();
            table.string("status");
            table.string("description");
            table.timestamps();
        })
        .await
}
