<p align="center">
  <a href="https://laravel.com/rust" target="_blank">
    <img src="https://raw.githubusercontent.com/laravel/art/master/logo-lockup/5%20SVG/2%20CMYK/1%20Full%20Color/laravel-logolockup-cmyk-red.svg" width="400" alt="Laravel for Rust logo">
  </a>
</p>

<h1 align="center">Laravel for Rust: Full-Stack Rust Web App Example</h1>

<p align="center">
  <strong>Laravel for Rust source code</strong> · Build Laravel-style web apps in Rust with Inertia, React, TypeScript, and Tailwind CSS
</p>

<p align="center">
  <a href="https://github.com/nteej/laravel-for-rust/actions/workflows/ci.yml"><img src="https://github.com/nteej/laravel-for-rust/actions/workflows/ci.yml/badge.svg" alt="CI status"></a>
  <img src="https://img.shields.io/badge/Rust-edition%202024-orange" alt="Rust edition 2024">
  <img src="https://img.shields.io/badge/framework-laravel--rust%200.2-red" alt="laravel-rust 0.2">
  <img src="https://img.shields.io/badge/license-MIT-blue" alt="MIT license">
</p>

<p align="center">
  <a href="https://www.youtube.com/watch?v=9znOFW6Bvg4">▶ Watch the talk</a> ·
  <a href="https://laravel.com/blog/laravel-rust-and-laravel-cloud-for-every-framework">Official announcement</a> ·
  <a href="https://laravel.com/rust/docs">Documentation</a> ·
  <a href="https://github.com/nteej/laravel-for-rust/issues">Issues</a>
</p>

---

This repository is the source-code implementation of the Rust introduction for the Laravel framework presented by Taylor Otwell in [this talk](https://www.youtube.com/watch?v=9znOFW6Bvg4). It is a working, full-stack example of [Laravel for Rust](https://laravel.com/rust), so you can read, run, and copy real application code instead of only watching the demo.

It covers routing, session auth, validated forms, models with relationships and policies, queued jobs, events, pagination, and an Inertia + React frontend, all in one small app.

**Good fit if you are looking for:** a Laravel for Rust example · a Rust web framework tutorial in the Laravel style · a Rust app with Inertia and React · a reference project for Laravel-style Rust code.

<p align="center">
  <img src="resources/images/sky.webp" alt="Soft pastel sky used as the app's welcome backdrop" width="100%">
</p>

---

## Contents

- [What's inside](#whats-inside)
- [Architecture](#architecture)
- [Tech stack](#tech-stack)
- [Getting started](#getting-started)
- [Everyday commands](#everyday-commands)
- [Project layout](#project-layout)
- [The Posts module](#the-posts-module)
- [Testing](#testing)
- [Learn more](#learn-more)
- [License](#license)

## What's inside

This is a small "Side Projects" control panel, the kind you would build to send a product newsletter to your users.

| Feature | Where it lives | What it demonstrates |
| --- | --- | --- |
| **Session login** | `src/http/handlers/sessions.rs`, `resources/js/pages/auth/Login.tsx` | Session auth with `Authenticatable` users and guest-only routes |
| **Campaigns** | `src/http/handlers/campaigns.rs`, `src/jobs/send_campaign.rs` | Validated form input, typed enums, and a queued job that streams recipients in batches |
| **Live dashboard** | `resources/js/pages/Dashboard.tsx` | Inertia polling (`usePoll`) to show a campaign's progress while it sends |
| **Activity feed** | `src/listeners/`, `src/events/` | Domain events that a listener turns into an audit trail |
| **Subscribers** | `src/http/handlers/subscribers.rs` | Paginated, user-scoped lists with eager-friendly typed queries |
| **Posts** | `src/http/handlers/posts.rs`, `src/models/post.rs` | Full CRUD resource, policies, and feature tests you can copy into your own module |

## Screenshots

These are from the seeded demo app: a campaign to all 600 subscribers was queued, sent in batches, and finished in 7.4 seconds.

<table>
  <tr>
    <td width="50%"><img src="docs/screenshots/01-login.png" alt="Login page"><br><sub><b>Sign in</b> with session auth</sub></td>
    <td width="50%"><img src="docs/screenshots/03-dashboard-sent.png" alt="Newsletter dashboard showing a sent campaign with progress and activity feed"><br><sub><b>Dashboard</b> with live campaign progress and an activity feed</sub></td>
  </tr>
  <tr>
    <td width="50%"><img src="docs/screenshots/04-posts-index.png" alt="Posts list with pagination"><br><sub><b>Posts</b>: your own posts, paginated</sub></td>
    <td width="50%"><img src="docs/screenshots/05-post-show.png" alt="Single post page with edit and delete actions"><br><sub><b>Post detail</b> with edit and delete for the author</sub></td>
  </tr>
  <tr>
    <td width="50%"><img src="docs/screenshots/06-post-create.png" alt="New post form"><br><sub><b>New post</b> form with validation</sub></td>
    <td width="50%"><img src="docs/screenshots/07-subscribers.png" alt="Subscribers list with segments"><br><sub><b>Subscribers</b> with customer and prospect segments</sub></td>
  </tr>
</table>

## Architecture

Requests enter through the Laravel for Rust router, pass the `web` middleware group (session, CSRF, Inertia), and are handled by thin, resource-oriented handlers. Long-running work such as sending a campaign goes to the queue, and the frontend stays in sync through Inertia.

```mermaid
flowchart LR
    Browser["Browser<br/>Inertia + React"] -->|HTTP| Router["Laravel for Rust router<br/>src/routes/web.rs"]
    Router --> Middleware["web middleware<br/>session · CSRF · Inertia"]
    Middleware --> Handlers["Resource handlers<br/>src/http/handlers/"]
    Handlers --> Models["Typed models & policies<br/>src/models/"]
    Models --> DB[("SQLite / PostgreSQL")]
    Handlers -->|dispatch| Queue["Queued jobs<br/>src/jobs/"]
    Queue -->|events| Listeners["Listeners<br/>src/listeners/"]
    Handlers -->|inertia::render| Browser
```

## Tech stack

- **Backend:** Rust (edition 2024), [`laravel-rust`](https://laravel.com/rust) 0.2, `serde`, `tokio`, `tracing`, `mimalloc`
- **Frontend:** React, TypeScript, [Inertia](https://inertiajs.com), Tailwind CSS v4, Vite
- **Storage:** SQLite out of the box, with PostgreSQL and Redis features enabled in `Cargo.toml`
- **Tooling:** `cargo fmt`, `cargo clippy`, `tsc`, `vp check`, GitHub Actions CI (`.github/workflows/ci.yml`)

## Getting started

### Prerequisites

- [Rust](https://rustup.rs) (stable toolchain)
- [Node.js](https://nodejs.org) and npm
- The `laravel` CLI (optional; `cargo run -- <command>` works too)

### Setup

```bash
# 1. Install JavaScript dependencies
npm install

# 2. Create your environment file and review it
cp .env.example .env

# 3. Build the frontend assets
npm run build

# 4. Create the database and run migrations
laravel migrate

# 5. (Optional) Seed a demo user, 600 subscribers, and sample posts
laravel db:seed

# 6. Start the app
laravel serve
```

The seeded demo account is `test@example.com`. Visit <http://localhost:8000/login> to sign in.

Prefer hot reloading while you work? Run `npm run dev`. It starts the Rust server, a queue worker, and Vite together.

## Everyday commands

| Task | Command |
| --- | --- |
| Run the test suite | `cargo test` (filter with `cargo test posts`) |
| Lint Rust | `cargo clippy --all-targets` |
| Format Rust | `cargo fmt` |
| Typecheck the frontend | `npm run types:check` |
| Lint and format the frontend | `npm run check` / `npm run check:fix` |
| Build frontend assets | `npm run build` (or `npm run build:ssr` for SSR) |
| List routes | `laravel route:list` |
| List app commands | `laravel list` |

## Project layout

```text
src/
├── app.rs                  Application configuration, migrations, auth, routing
├── routes/                 web.rs, api.rs, channels.rs
├── http/
│   ├── handlers/           One module per resource (campaigns, posts, subscribers, …)
│   └── middleware/         HandleInertiaRequests and friends
├── models/                 Models with their factories and policies (post.rs, campaign.rs, …)
├── jobs/                   Queued jobs (SendCampaign)
├── events/ & listeners/    Domain events and their listeners
└── console/                Custom console commands
database/
├── migrations/             Forward-only schema migrations
└── seeders/                Demo data
resources/
├── js/pages/               Inertia React pages (Dashboard, Posts/, Subscribers/, …)
├── js/components/          Reusable React components (PostForm)
└── js/layouts/             AppLayout with the shared navigation
tests/                      HTTP feature tests and direct job tests
```

## The Posts module

Posts are the template to copy when you add your own resource. The module follows the conventions in [`AGENTS.md`](AGENTS.md):

- **Model, policy, and factory together:** [`src/models/post.rs`](src/models/post.rs) defines `Post`, `PostPolicy` (`view`, `update`, `delete`, all restricted to the author), and `PostFactory`.
- **Lean resource handler:** [`src/http/handlers/posts.rs`](src/http/handlers/posts.rs) uses only the standard `index`, `create`, `store`, `show`, `edit`, `update`, and `destroy` actions. Input is validated through a `#[laravel::input(fills = Post)]` struct, so untrusted fields can't be mass-assigned.
- **One line of routing:** `resource!(posts)` in [`src/routes/web.rs`](src/routes/web.rs) registers all seven routes behind the `Authenticate` middleware.
- **Inertia pages:** `resources/js/pages/Posts/` (Index, Show, Create, Edit), with the form shared through `resources/js/components/PostForm.tsx`.
- **Tests:** [`tests/posts.rs`](tests/posts.rs) covers guest redirects, scoped listings, create and update and delete, validation errors, and cross-user `403`s.

| Method | URI | Handler | Who can use it |
| --- | --- | --- | --- |
| `GET` | `/posts` | `posts::index` | Signed-in users (their own posts) |
| `GET` | `/posts/create` | `posts::create` | Signed-in users |
| `POST` | `/posts` | `posts::store` | Signed-in users |
| `GET` | `/posts/{post}` | `posts::show` | Author only |
| `GET` | `/posts/{post}/edit` | `posts::edit` | Author only |
| `PUT`/`PATCH` | `/posts/{post}` | `posts::update` | Author only |
| `DELETE` | `/posts/{post}` | `posts::destroy` | Author only |

## Testing

```bash
cargo test              # every Rust feature and job test
cargo test posts        # just the Posts module
npm run types:check     # TypeScript
```

Each test runs against an isolated database that rolls back automatically, and external side effects are faked (`queue::fake()`, `mail::fake()`). The full CI pipeline runs `cargo fmt --check`, `cargo clippy --all-targets -- -D warnings`, `cargo test`, and the frontend checks against PostgreSQL.

## Learn more

- [Taylor Otwell's talk on Rust in Laravel](https://www.youtube.com/watch?v=9znOFW6Bvg4) — the talk this repository implements
- [Introducing Laravel for Rust](https://laravel.com/blog/laravel-rust-and-laravel-cloud-for-every-framework) — the official announcement
- [Laravel for Rust documentation](https://laravel.com/rust/docs) — start with the [installation guide](https://laravel.com/rust/docs/installation)
- [Routing](https://laravel.com/rust/docs/routing), [Validation](https://laravel.com/rust/docs/validation), [Models](https://laravel.com/rust/docs/models), [Queues](https://laravel.com/rust/docs/queues), [Inertia](https://laravel.com/rust/docs/inertia), [Testing](https://laravel.com/rust/docs/testing)
- [Inertia.js documentation](https://inertiajs.com/docs/v3) for client-side APIs such as `<Form>` and `usePoll`
- [`AGENTS.md`](AGENTS.md) — project conventions and the skills that guide contributors and AI agents

## Contributing

Check sibling files before adding code and follow the existing patterns. Keep handlers resource-oriented, put each model's policy and factory beside the model, and write tests that exercise app behavior rather than framework internals. Run `cargo fmt`, `cargo clippy --all-targets`, `cargo test`, and `npm run check` before you open a pull request.

## Code of Conduct

To keep the Laravel community welcoming to everyone, please review and follow the [Code of Conduct](https://laravel.com/docs/contributions#code-of-conduct).

## Security Vulnerabilities

Please review [our security policy](https://github.com/laravel/rust/security/policy) for how to report security issues.

## License

Laravel for Rust is open-source software licensed under the [MIT license](https://opensource.org/licenses/MIT). See [`LICENSE.md`](LICENSE.md).
