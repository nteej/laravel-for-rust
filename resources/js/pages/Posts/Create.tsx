import { Head, Link } from '@inertiajs/react';

import PostForm from '../../components/PostForm';
import AppLayout from '../../layouts/AppLayout';

export default function Create() {
    return (
        <AppLayout>
            <Head title="New post" />

            <Link href="/posts" className="text-xs text-zinc-500 hover:text-zinc-900">
                ← All posts
            </Link>

            <h1 className="mt-4 mb-5 text-lg font-semibold">New post</h1>

            <PostForm action="/posts" method="post" submitLabel="Create post" />
        </AppLayout>
    );
}
