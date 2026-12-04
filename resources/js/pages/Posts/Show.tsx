import { Head, Link } from '@inertiajs/react';

import AppLayout from '../../layouts/AppLayout';
import { timeAgo } from '../../lib/time';

interface Post {
    id: number;
    title: string;
    body: string;
    created_at: string;
    updated_at: string;
}

interface Props {
    post: Post;
}

export default function Show({ post }: Props) {
    return (
        <AppLayout>
            <Head title={post.title} />

            <Link href="/posts" className="text-xs text-zinc-500 hover:text-zinc-900">
                ← All posts
            </Link>

            <article className="mt-4 rounded-lg border border-zinc-200 bg-white p-6">
                <header className="mb-5 flex items-start justify-between gap-4">
                    <div>
                        <h1 className="text-xl font-semibold">{post.title}</h1>
                        <p className="mt-1 text-xs text-zinc-500">Published {timeAgo(post.created_at)}</p>
                    </div>

                    <div className="flex shrink-0 gap-3 text-xs">
                        <Link href={`/posts/${post.id}/edit`} className="text-zinc-500 hover:text-zinc-900">
                            Edit
                        </Link>
                        <Link
                            href={`/posts/${post.id}`}
                            method="delete"
                            as="button"
                            className="text-red-600 hover:text-red-700"
                        >
                            Delete
                        </Link>
                    </div>
                </header>

                <p className="text-sm leading-relaxed whitespace-pre-wrap text-zinc-800">{post.body}</p>
            </article>
        </AppLayout>
    );
}
