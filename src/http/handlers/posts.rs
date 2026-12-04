use laravel::inertia::{self, Page, props};
use laravel::model::{create, update};
use laravel::prelude::*;

use crate::models::{Post, PostPolicy, User};

#[laravel::input(fills = Post)]
#[validate(authenticated)]
pub struct PostInput {
    #[validate(required, max_length(255))]
    pub title: String,
    #[validate(required)]
    pub body: String,
}

pub async fn index(Authenticated(user): Authenticated<User>) -> laravel::Result<Page> {
    let posts = user.posts().order_by(Post::id.desc()).paginate(10).await?;

    Ok(inertia::render("Posts/Index", props! { posts }))
}

pub async fn create() -> Page {
    inertia::render("Posts/Create", props! {})
}

pub async fn store(
    Authenticated(user): Authenticated<User>,
    Valid(input): Valid<PostInput>,
) -> laravel::Result<Redirect> {
    let post = create!(Post { user: &user, ..input }).await?;

    Ok(redirect!(show, &post))
}

pub async fn show(Authenticated(user): Authenticated<User>, post: Post) -> laravel::Result<Page> {
    user.authorize(PostPolicy::view, &post).await?;

    Ok(inertia::render("Posts/Show", props! { post }))
}

pub async fn edit(Authenticated(user): Authenticated<User>, post: Post) -> laravel::Result<Page> {
    user.authorize(PostPolicy::update, &post).await?;

    Ok(inertia::render("Posts/Edit", props! { post }))
}

pub async fn update(
    Authenticated(user): Authenticated<User>,
    mut post: Post,
    Valid(input): Valid<PostInput>,
) -> laravel::Result<Redirect> {
    user.authorize(PostPolicy::update, &post).await?;

    update!(post { ..input }).await?;

    Ok(redirect!(show, &post))
}

pub async fn destroy(Authenticated(user): Authenticated<User>, post: Post) -> laravel::Result<Redirect> {
    user.authorize(PostPolicy::delete, &post).await?;

    post.delete().await?;

    Ok(redirect!(index))
}
