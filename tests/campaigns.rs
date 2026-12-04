use app::jobs::SendCampaign;
use app::models::{Audience, User};
use laravel::queue;
use laravel::testing::prelude::*;

#[laravel::test]
async fn creating_a_campaign_queues_a_job_for_sending(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;
    let queue = queue::fake();

    app.post("/campaigns")
        .acting_as(&user)
        .form([("name", "Introducing Laravel for Rust"), ("audience", "customers")])
        .await
        .assert_redirect_to("/dashboard");

    queue.assert_pushed_where::<SendCampaign>(|job| {
        job.campaign.name == "Introducing Laravel for Rust" && job.campaign.audience == Audience::Customers
    });

    app.assert_database_has(
        "campaigns",
        json!({ "user_id": user.id, "name": "Introducing Laravel for Rust", "status": "queued" }),
    )
    .await;

    app.assert_database_has(
        "campaign_activities",
        json!({ "status": "queued", "description": "queued for customers" }),
    )
    .await;

    Ok(())
}

#[laravel::test]
async fn a_campaign_needs_a_name_and_a_valid_audience(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;
    let queue = queue::fake();

    app.post("/campaigns")
        .acting_as(&user)
        .form([("name", ""), ("audience", "martians")])
        .await
        .assert_redirect()
        .assert_invalid(&["name", "audience"]);

    queue.assert_nothing_pushed();
    app.assert_database_count("campaigns", 0).await;

    Ok(())
}

#[laravel::test]
async fn guests_cannot_create_campaigns(app: Application) {
    app.post("/campaigns")
        .form([("name", "Hello"), ("audience", "everyone")])
        .await
        .assert_redirect_to("/login");
}
