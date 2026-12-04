import { Head, Link } from '@inertiajs/react';

import AppLayout from '../../layouts/AppLayout';
import { timeAgo } from '../../lib/time';

interface Post {
    id: number;
    title: string;
    updated_at: string;
}

interface Props {
    posts: {
        data: Post[];
        total: number;
        links: { url: string | null; label: string; active: boolean }[];
    };
}

export default function Index({ posts }: Props) {
    return (
        <AppLayout>
            <Head title="Posts" />

            <div className="mb-5 flex items-center justify-between">
                <div className="flex items-baseline gap-3">
                    <h1 className="text-lg font-semibold">Posts</h1>
                    <span className="text-xs text-zinc-500">{posts.total} total</span>
                </div>

                <Link
                    href="/posts/create"
                    className="rounded-md bg-zinc-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-zinc-700"
                >
                    + New post
                </Link>
            </div>

            <div className="overflow-hidden rounded-lg border border-zinc-200 bg-white text-xs">
                {posts.data.length === 0 ? (
                    <p className="px-4 py-6 text-center text-zinc-500">No posts yet. Write your first one.</p>
                ) : (
                    posts.data.map((post) => (
                        <div
                            key={post.id}
                            className="flex items-center justify-between border-b border-zinc-100 px-4 py-3 last:border-0"
                        >
                            <div>
                                <Link href={`/posts/${post.id}`} className="font-medium hover:underline">
                                    {post.title}
                                </Link>
                                <p className="text-zinc-500">Updated {timeAgo(post.updated_at)}</p>
                            </div>

                            <Link href={`/posts/${post.id}/edit`} className="text-zinc-500 hover:text-zinc-900">
                                Edit
                            </Link>
                        </div>
                    ))
                )}
            </div>

            <nav className="mt-4 flex flex-wrap gap-1 text-xs">
                {posts.links.map((link, index) =>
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
