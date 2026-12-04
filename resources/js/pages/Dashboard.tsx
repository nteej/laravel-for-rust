import { Form, Head, usePoll } from '@inertiajs/react';
import { useEffect, useState } from 'react';

import AppLayout from '../layouts/AppLayout';
import { secondsBetween, timeAgo } from '../lib/time';

type Audience = 'customers' | 'prospects' | 'everyone';
type Status = 'queued' | 'sending' | 'sent';

interface Campaign {
    id: number;
    name: string;
    audience: Audience;
    status: Status;
    recipients_count: number;
    sent_count: number;
    started_at: string | null;
    finished_at: string | null;
    created_at: string;
}

interface Activity {
    id: number;
    status: Status;
    description: string;
    created_at: string;
    campaign: { name: string };
}

interface Props {
    campaigns: Campaign[];
    activities: Activity[];
    audiences: Record<Audience, number>;
}

const audienceLabels: Record<Audience, string> = {
    customers: 'Customers',
    prospects: 'Prospects',
    everyone: 'Everyone',
};

export default function Dashboard({ campaigns, activities, audiences }: Props) {
    const [composing, setComposing] = useState(false);
    const isSending = campaigns.some((campaign) => campaign.status !== 'sent');
    const { start, stop } = usePoll(1000, { only: ['campaigns', 'activities'] }, { autoStart: false });

    useEffect(() => {
        if (isSending) start();
        else stop();
    }, [isSending, start, stop]);

    return (
        <AppLayout>
            <Head title="Newsletter" />

            <div className="mb-5 flex items-center justify-between">
                <h1 className="flex items-center gap-3 text-lg font-semibold">
                    <span className="flex size-7 items-center justify-center rounded-md bg-amber-400 text-xs font-bold">
                        //
                    </span>
                    Newsletter
                </h1>

                <button
                    type="button"
                    onClick={() => setComposing(!composing)}
                    className="rounded-md bg-zinc-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-zinc-700"
                >
                    {composing ? '× New campaign' : '+ New campaign'}
                </button>
            </div>

            {composing && (
                <Form
                    action="/campaigns"
                    method="post"
                    onSuccess={() => setComposing(false)}
                    className="mb-4 rounded-lg border border-zinc-200 bg-white p-3"
                >
                    {({ errors, processing }) => (
                        <>
                            <div className="flex gap-2">
                                <input
                                    type="text"
                                    name="name"
                                    placeholder="November product update"
                                    autoFocus
                                    className="flex-1 rounded-md border border-zinc-300 px-3 py-1.5 text-sm outline-none focus:border-zinc-900"
                                />
                                <select
                                    name="audience"
                                    defaultValue="customers"
                                    className="w-44 rounded-md border border-zinc-300 bg-white px-2 py-1.5 text-sm outline-none focus:border-zinc-900"
                                >
                                    {(Object.keys(audienceLabels) as Audience[]).map((audience) => (
                                        <option key={audience} value={audience}>
                                            {audienceLabels[audience]} ({audiences[audience]})
                                        </option>
                                    ))}
                                </select>
                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="rounded-md bg-zinc-900 px-4 text-xs font-medium text-white hover:bg-zinc-700 disabled:opacity-50"
                                >
                                    Send
                                </button>
                            </div>
                            {(errors.name || errors.audience) && (
                                <p className="mt-2 text-xs text-red-600">{errors.name ?? errors.audience}</p>
                            )}
                        </>
                    )}
                </Form>
            )}

            <CampaignTable campaigns={campaigns} />

            <h2 className="mt-10 mb-3 text-sm font-medium">Activity</h2>
            <ActivityFeed activities={activities} />
        </AppLayout>
    );
}

function CampaignTable({ campaigns }: { campaigns: Campaign[] }) {
    return (
        <div className="overflow-hidden rounded-lg border border-zinc-200 bg-white text-xs">
            <div className="grid grid-cols-3 border-b border-zinc-200 bg-zinc-50 px-4 py-2.5 font-medium text-zinc-600">
                <span>Campaign</span>
                <span>Progress</span>
                <span>Status</span>
            </div>

            {campaigns.length === 0 ? (
                <p className="px-4 py-6 text-center text-zinc-500">No campaigns yet. Create one to watch it send.</p>
            ) : (
                campaigns.map((campaign) => <CampaignRow key={campaign.id} campaign={campaign} />)
            )}
        </div>
    );
}

function CampaignRow({ campaign }: { campaign: Campaign }) {
    const percent = campaign.recipients_count > 0 ? (campaign.sent_count / campaign.recipients_count) * 100 : 0;

    return (
        <div className="grid grid-cols-3 items-center border-b border-zinc-100 px-4 py-3 last:border-0">
            <div>
                <p className="font-medium">{campaign.name}</p>
                <p className="text-zinc-500">
                    To {audienceLabels[campaign.audience].toLowerCase()} · #{campaign.id}
                </p>
            </div>

            <div className="pr-8">
                <p className="mb-1.5">
                    <span className="font-medium">{campaign.sent_count}</span>
                    <span className="text-zinc-400"> / {campaign.recipients_count}</span>
                </p>
                <div className="h-1 overflow-hidden rounded-full bg-zinc-100">
                    <div
                        className={`h-full rounded-full transition-all duration-500 ${campaign.status === 'sent' ? 'bg-emerald-500' : 'bg-amber-400'}`}
                        style={{ width: `${percent}%` }}
                    />
                </div>
            </div>

            <CampaignStatusBadge campaign={campaign} />
        </div>
    );
}

function CampaignStatusBadge({ campaign }: { campaign: Campaign }) {
    if (campaign.status === 'sent' && campaign.started_at && campaign.finished_at) {
        return (
            <div className="flex items-start gap-2">
                <span className="mt-0.5 flex size-3.5 items-center justify-center rounded-full bg-emerald-500 text-[8px] text-white">
                    ✓
                </span>
                <div>
                    <p className="font-medium">Sent</p>
                    <p className="text-zinc-500">
                        {timeAgo(campaign.finished_at)} · took{' '}
                        {secondsBetween(campaign.started_at, campaign.finished_at)}s
                    </p>
                </div>
            </div>
        );
    }

    const sending = campaign.status === 'sending';

    return (
        <div className="flex items-start gap-2">
            <span
                className={`mt-0.5 size-3.5 rounded-full border-2 ${sending ? 'animate-spin border-amber-400 border-t-transparent' : 'border-zinc-300'}`}
            />
            <div>
                <p className="font-medium">{sending ? 'Sending' : 'Queued'}</p>
                <p className="text-zinc-500">{timeAgo(campaign.started_at ?? campaign.created_at)}</p>
            </div>
        </div>
    );
}

const dotColors: Record<Status, string> = {
    queued: 'bg-zinc-300',
    sending: 'bg-amber-400',
    sent: 'bg-emerald-500',
};

function ActivityFeed({ activities }: { activities: Activity[] }) {
    if (activities.length === 0) {
        return (
            <div className="flex h-44 flex-col items-center justify-center rounded-lg border border-zinc-200 bg-white bg-[radial-gradient(#e4e4e7_1px,transparent_1px)] [background-size:12px_12px] text-xs">
                <p className="font-medium">No activity yet</p>
                <p className="text-zinc-500">Events from your campaigns will show up here.</p>
            </div>
        );
    }

    return (
        <ul className="rounded-lg border border-zinc-200 bg-white text-xs">
            {activities.map((activity) => (
                <li key={activity.id} className="flex items-center justify-between px-4 py-2.5">
                    <span className="flex items-center gap-3">
                        <span className={`size-1.5 rounded-full ${dotColors[activity.status]}`} />
                        <span>
                            <span className="font-medium">{activity.campaign.name}</span>{' '}
                            <span className="text-zinc-600">{activity.description}</span>
                        </span>
                    </span>
                    <span className="text-zinc-400">{timeAgo(activity.created_at)}</span>
                </li>
            ))}
        </ul>
    );
}
