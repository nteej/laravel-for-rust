use laravel::db::AnyTransaction;

pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("subscribers", |table| {
            table.id();
            table.foreign_id("user_id").constrained().cascade_on_delete();
            table.string("name");
            table.string("email");
            table.boolean("is_customer").default(false);
            table.timestamps();

            table.unique(["user_id", "email"]);
        })
        .await
}
