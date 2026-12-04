use laravel::event::{Event, listener};
use laravel::model::create;

use crate::events::CampaignStatusChanged;
use crate::models::{Audience, Campaign, CampaignActivity, CampaignStatus};

#[listener]
pub async fn record_campaign_activity(event: Event<CampaignStatusChanged>) -> laravel::Result<()> {
    let campaign = Campaign::find_or_fail(event.campaign_id).await?;

    create!(CampaignActivity {
        campaign: &campaign,
        status: event.status,
        description: describe(&campaign, event.status),
    })
    .await?;

    Ok(())
}

fn describe(campaign: &Campaign, status: CampaignStatus) -> String {
    match status {
        CampaignStatus::Queued => format!("queued for {}", audience_label(campaign.audience)),
        CampaignStatus::Sending => "started sending".to_owned(),
        CampaignStatus::Sent => {
            let seconds = match (campaign.started_at, campaign.finished_at) {
                (Some(started), Some(finished)) => finished.duration_since(started).as_secs_f64(),
                _ => 0.0,
            };

            format!("sent to {} people in {seconds:.1}s", campaign.sent_count)
        }
    }
}

fn audience_label(audience: Audience) -> &'static str {
    match audience {
        Audience::Customers => "customers",
        Audience::Prospects => "prospects",
        Audience::Everyone => "everyone",
    }
}
