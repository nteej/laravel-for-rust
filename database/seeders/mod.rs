use laravel::db::seeder;
use laravel::model::create;

use crate::models::{Post, Subscriber, User};

#[seeder(default, without_events)]
pub async fn database() -> laravel::Result<()> {
    let user = create!(User::factory() {
        name: "Test User",
        email: "test@example.com",
    })
    .await?;

    Subscriber::factory()
        .customer()
        .count(386)
        .for_(Subscriber::user, &user)
        .create()
        .await?;

    Subscriber::factory()
        .count(214)
        .for_(Subscriber::user, &user)
        .create()
        .await?;

    Post::factory().count(3).for_(Post::user, &user).create().await?;

    Ok(())
}
