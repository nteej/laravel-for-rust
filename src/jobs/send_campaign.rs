use std::time::Duration;

use laravel::model::update;
use laravel::queue::{Queueable, job};
use laravel::stream::TryStreamExt;

use crate::events::CampaignStatusChanged;
use crate::models::{Campaign, CampaignStatus, Subscriber};

const BATCH_SIZE: u64 = 25;

#[derive(Queueable)]
pub struct SendCampaign {
    pub campaign: Campaign,
}

#[job]
impl SendCampaign {
    async fn handle(self) -> laravel::Result<()> {
        let mut campaign = self.campaign;

        let recipients = campaign.recipients().count().await?;

        update!(campaign {
            status: CampaignStatus::Sending,
            recipients_count: recipients as i64,
            sent_count: 0,
            started_at: laravel::now(),
        })
        .await?;

        CampaignStatusChanged::from(&campaign).dispatch().await?;

        let mut batches = campaign.recipients().chunk_by_id(BATCH_SIZE);

        while let Some(subscribers) = batches.try_next().await? {
            deliver(&campaign, &subscribers).await;

            let sent_count = campaign.sent_count + subscribers.len() as i64;

            update!(campaign { sent_count }).await?;
        }

        update!(campaign {
            status: CampaignStatus::Sent,
            finished_at: laravel::now(),
        })
        .await?;

        CampaignStatusChanged::from(&campaign).dispatch().await?;

        Ok(())
    }
}

// Stands in for a real mail provider's batch API, paced so the dashboard can show progress...
async fn deliver(campaign: &Campaign, subscribers: &[Subscriber]) {
    tracing::info!(
        campaign = campaign.id,
        recipients = subscribers.len(),
        "Delivered campaign batch"
    );

    tokio::time::sleep(Duration::from_millis(300)).await;
}
