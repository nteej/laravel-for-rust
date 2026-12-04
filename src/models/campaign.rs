use laravel::model::{BelongsTo, Faker, HasMany, IntoCreate, create, factory, model};
use laravel::prelude::*;
use laravel::time::Timestamp;
use serde::{Deserialize, Serialize};

use crate::models::{Subscriber, User};

#[derive(Clone, Copy, Debug, PartialEq, Serialize, Deserialize, Enum)]
#[serde(rename_all = "snake_case")]
pub enum Audience {
    Customers,
    Prospects,
    Everyone,
}

#[derive(Clone, Copy, Debug, PartialEq, Serialize, Deserialize, Enum)]
#[serde(rename_all = "snake_case")]
pub enum CampaignStatus {
    Queued,
    Sending,
    Sent,
}

#[model]
pub struct Campaign {
    pub id: u64,
    pub user_id: u64,
    pub name: String,
    pub audience: Audience,
    #[default]
    pub status: CampaignStatus,
    #[default]
    pub recipients_count: i64,
    #[default]
    pub sent_count: i64,
    pub started_at: Option<Timestamp>,
    pub finished_at: Option<Timestamp>,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,

    #[belongs_to]
    pub user: BelongsTo<User>,
    #[has_many]
    pub activities: HasMany<CampaignActivity>,
}

impl Campaign {
    pub fn recipients(&self) -> laravel::db::Builder<Subscriber> {
        let query = Subscriber::query().filter(Subscriber::user_id.eq(self.user_id));

        match self.audience {
            Audience::Everyone => query,
            Audience::Customers => query.filter(Subscriber::is_customer.eq(true)),
            Audience::Prospects => query.filter(Subscriber::is_customer.eq(false)),
        }
    }
}

#[model]
pub struct CampaignActivity {
    pub id: u64,
    pub campaign_id: u64,
    pub status: CampaignStatus,
    pub description: String,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,

    #[belongs_to]
    pub campaign: BelongsTo<Campaign>,
}

#[factory(Campaign)]
pub struct CampaignFactory;

impl CampaignFactory {
    fn definition(fake: &mut Faker) -> impl IntoCreate<Campaign> {
        create!(Campaign {
            user: User::factory(),
            name: fake.sentence(),
            audience: Audience::Everyone,
        })
    }
}
