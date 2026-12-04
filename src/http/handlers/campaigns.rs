use laravel::model::create;
use laravel::prelude::*;

use crate::events::CampaignStatusChanged;
use crate::http::handlers::dashboard;
use crate::jobs::SendCampaign;
use crate::models::{Audience, Campaign, User};

#[laravel::input(fills = Campaign)]
#[validate(authenticated)]
pub struct NewCampaign {
    #[validate(required, max_length(255))]
    pub name: String,
    pub audience: Audience,
}

pub async fn store(
    Authenticated(user): Authenticated<User>,
    Valid(input): Valid<NewCampaign>,
) -> laravel::Result<Redirect> {
    let campaign = create!(Campaign { user: &user, ..input }).await?;

    CampaignStatusChanged::from(&campaign).dispatch().await?;

    SendCampaign { campaign }.dispatch().await?;

    Ok(redirect!(dashboard::show))
}
