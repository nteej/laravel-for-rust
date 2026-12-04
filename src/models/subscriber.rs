use laravel::model::{BelongsTo, Faker, IntoCreate, create, factory, model};
use laravel::time::Timestamp;

use crate::models::User;

#[model]
pub struct Subscriber {
    pub id: u64,
    pub user_id: u64,
    pub name: String,
    pub email: String,
    #[default]
    pub is_customer: bool,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,

    #[belongs_to]
    pub user: BelongsTo<User>,
}

#[factory(Subscriber)]
pub struct SubscriberFactory;

impl SubscriberFactory {
    fn definition(fake: &mut Faker) -> impl IntoCreate<Subscriber> {
        create!(Subscriber {
            user: User::factory(),
            name: fake.name(),
            email: fake.unique().email(),
        })
    }

    pub fn customer(self) -> Self {
        self.state(|subscriber, _| subscriber.is_customer(true))
    }
}
