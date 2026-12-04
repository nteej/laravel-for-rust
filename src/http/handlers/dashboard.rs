use laravel::inertia::{self, Page, props};
use laravel::prelude::*;

use crate::models::{Campaign, CampaignActivity, Subscriber, User};

#[laravel::auth::page(home)]
pub async fn show(Authenticated(user): Authenticated<User>) -> laravel::Result<Page> {
    let campaigns = user.campaigns().order_by(Campaign::id.desc()).limit(10).get().await?;

    let activities = CampaignActivity::query()
        .has_where(CampaignActivity::campaign, Campaign::user_id.eq(user.id))
        .with(CampaignActivity::campaign)
        .order_by(CampaignActivity::id.desc())
        .limit(10)
        .get()
        .await?;

    let customers = user
        .subscribers()
        .filter(Subscriber::is_customer.eq(true))
        .count()
        .await?;
    let subscribers = user.subscribers().count().await?;

    Ok(inertia::render(
        "Dashboard",
        props! {
            campaigns,
            activities,
            audiences => props! {
                customers => customers,
                prospects => subscribers - customers,
                everyone => subscribers,
            },
        },
    ))
}
