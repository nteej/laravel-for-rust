import { Head, Link } from '@inertiajs/react';

import AppLayout from '../../layouts/AppLayout';

interface Subscriber {
    id: number;
    name: string;
    email: string;
    is_customer: boolean;
}

interface Props {
    subscribers: {
        data: Subscriber[];
        total: number;
        links: { url: string | null; label: string; active: boolean }[];
    };
}

export default function Index({ subscribers }: Props) {
    return (
        <AppLayout>
            <Head title="Subscribers" />

            <div className="mb-5 flex items-baseline justify-between">
                <h1 className="text-lg font-semibold">Subscribers</h1>
                <span className="text-xs text-zinc-500">{subscribers.total} total</span>
            </div>

            <div className="overflow-hidden rounded-lg border border-zinc-200 bg-white text-xs">
                <div className="grid grid-cols-3 border-b border-zinc-200 bg-zinc-50 px-4 py-2.5 font-medium text-zinc-600">
                    <span>Name</span>
                    <span>Email</span>
                    <span>Segment</span>
                </div>

                {subscribers.data.length === 0 ? (
                    <p className="px-4 py-6 text-center text-zinc-500">No subscribers yet.</p>
                ) : (
                    subscribers.data.map((subscriber) => (
                        <div
                            key={subscriber.id}
                            className="grid grid-cols-3 border-b border-zinc-100 px-4 py-2.5 last:border-0"
                        >
                            <span className="font-medium">{subscriber.name}</span>
                            <span className="text-zinc-600">{subscriber.email}</span>
                            <span className="text-zinc-500">{subscriber.is_customer ? 'Customer' : 'Prospect'}</span>
                        </div>
                    ))
                )}
            </div>

            <nav className="mt-4 flex flex-wrap gap-1 text-xs">
                {subscribers.links.map((link, index) =>
                    link.url ? (
                        <Link
                            key={index}
                            href={link.url}
                            preserveScroll
                            className={`rounded px-2 py-1 ${link.active ? 'bg-zinc-900 text-white' : 'text-zinc-600 hover:bg-zinc-200'}`}
                            dangerouslySetInnerHTML={{ __html: link.label }}
                        />
                    ) : (
                        <span
                            key={index}
                            className="px-2 py-1 text-zinc-400"
                            dangerouslySetInnerHTML={{ __html: link.label }}
                        />
                    ),
                )}
            </nav>
        </AppLayout>
    );
}
