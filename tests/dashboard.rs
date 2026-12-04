use app::models::{Campaign, Subscriber, User};
use laravel::testing::prelude::*;

#[laravel::test]
async fn guests_are_redirected_to_login(app: Application) {
    app.get("/dashboard").await.assert_redirect_to("/login");
}

#[laravel::test]
async fn the_dashboard_shows_only_the_users_campaigns(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;
    Campaign::factory()
        .count(2)
        .for_(Campaign::user, &user)
        .create()
        .await?;
    Campaign::factory().create().await?;
    Subscriber::factory()
        .customer()
        .count(3)
        .for_(Subscriber::user, &user)
        .create()
        .await?;
    Subscriber::factory()
        .count(2)
        .for_(Subscriber::user, &user)
        .create()
        .await?;

    app.get("/dashboard")
        .acting_as(&user)
        .await
        .assert_inertia()
        .component("Dashboard")
        .has_count("campaigns", 2)
        .equals("audiences", json!({ "customers": 3, "prospects": 2, "everyone": 5 }));

    Ok(())
}
