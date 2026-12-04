use laravel::event::Event;

use crate::models::{Campaign, CampaignStatus};

#[derive(Event)]
pub struct CampaignStatusChanged {
    pub campaign_id: u64,
    pub status: CampaignStatus,
}

impl From<&Campaign> for CampaignStatusChanged {
    fn from(campaign: &Campaign) -> Self {
        Self {
            campaign_id: campaign.id,
            status: campaign.status,
        }
    }
}
