use laravel::inertia::{self, Page, props};
use laravel::prelude::*;

use crate::models::{Subscriber, User};

pub async fn index(Authenticated(user): Authenticated<User>) -> laravel::Result<Page> {
    let subscribers = user.subscribers().order_by(Subscriber::id.desc()).paginate(25).await?;

    Ok(inertia::render("Subscribers/Index", props! { subscribers }))
}
