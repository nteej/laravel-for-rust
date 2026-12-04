use app::jobs::SendCampaign;
use app::models::{Audience, Campaign, CampaignActivity, CampaignStatus, Subscriber, User};
use laravel::model::create;
use laravel::testing::prelude::*;

#[laravel::test]
async fn sending_a_campaign_delivers_to_its_audience(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;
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
    Subscriber::factory().customer().create().await?;

    let campaign = create!(Campaign::factory() { user: &user, audience: Audience::Customers }).await?;

    app.job(SendCampaign {
        campaign: campaign.clone(),
    })
    .await
    .assert_succeeded();

    let campaign = Campaign::find_or_fail(campaign.id).await?;
    assert_eq!(campaign.status, CampaignStatus::Sent);
    assert_eq!(campaign.recipients_count, 3);
    assert_eq!(campaign.sent_count, 3);
    assert!(campaign.finished_at.is_some());

    let statuses = CampaignActivity::query()
        .filter(CampaignActivity::campaign_id.eq(campaign.id))
        .order_by(CampaignActivity::id.asc())
        .pluck(CampaignActivity::status)
        .await?;
    assert_eq!(statuses, [CampaignStatus::Sending, CampaignStatus::Sent]);

    Ok(())
}
