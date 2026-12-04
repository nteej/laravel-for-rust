use app::models::{Post, User};
use laravel::testing::prelude::*;

#[laravel::test]
async fn guests_are_redirected_to_login(app: Application) {
    app.get("/posts").await.assert_redirect_to("/login");
}

#[laravel::test]
async fn users_see_only_their_own_posts(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;
    let other = User::factory().create().await?;

    Post::factory().for_(Post::user, &user).count(2).create().await?;
    Post::factory().for_(Post::user, &other).create().await?;

    app.get("/posts")
        .acting_as(&user)
        .await
        .assert_inertia()
        .component("Posts/Index")
        .has_count("posts.data", 2);

    Ok(())
}

#[laravel::test]
async fn users_can_create_a_post(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;

    app.post("/posts")
        .acting_as(&user)
        .form([
            ("title", "Introducing Laravel for Rust"),
            ("body", "A full-stack starter."),
        ])
        .await
        .assert_redirect();

    app.assert_database_has(
        "posts",
        json!({ "user_id": user.id, "title": "Introducing Laravel for Rust", "body": "A full-stack starter." }),
    )
    .await;

    Ok(())
}

#[laravel::test]
async fn a_post_needs_a_title_and_body(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;

    app.post("/posts")
        .acting_as(&user)
        .form([("title", ""), ("body", "")])
        .await
        .assert_redirect()
        .assert_invalid(&["title", "body"]);

    app.assert_database_count("posts", 0).await;

    Ok(())
}

#[laravel::test]
async fn users_can_update_their_own_post(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;
    let post = Post::factory().for_(Post::user, &user).create().await?;

    app.put(format!("/posts/{}", post.id))
        .acting_as(&user)
        .form([("title", "Revised title"), ("body", "Revised body.")])
        .await
        .assert_redirect_to(format!("/posts/{}", post.id));

    app.assert_database_has(
        "posts",
        json!({ "id": post.id, "title": "Revised title", "body": "Revised body." }),
    )
    .await;

    Ok(())
}

#[laravel::test]
async fn users_can_delete_their_own_post(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;
    let post = Post::factory().for_(Post::user, &user).create().await?;

    app.delete(format!("/posts/{}", post.id))
        .acting_as(&user)
        .await
        .assert_redirect_to("/posts");

    app.assert_model_missing(&post).await;

    Ok(())
}

#[laravel::test]
async fn users_cannot_view_edit_update_or_delete_someone_elses_post(app: Application) -> laravel::Result<()> {
    let owner = User::factory().create().await?;
    let intruder = User::factory().create().await?;
    let post = Post::factory().for_(Post::user, &owner).create().await?;
    let url = format!("/posts/{}", post.id);

    app.get(&url).acting_as(&intruder).await.assert_forbidden();
    app.get(format!("{url}/edit"))
        .acting_as(&intruder)
        .await
        .assert_forbidden();

    app.put(&url)
        .acting_as(&intruder)
        .form([("title", "Hijacked"), ("body", "Nope.")])
        .await
        .assert_forbidden();

    app.delete(&url).acting_as(&intruder).await.assert_forbidden();

    app.assert_model_exists(&post).await;

    Ok(())
}
