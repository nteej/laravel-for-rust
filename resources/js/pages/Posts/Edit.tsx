import { Head, Link } from '@inertiajs/react';

import PostForm from '../../components/PostForm';
import AppLayout from '../../layouts/AppLayout';

interface Post {
    id: number;
    title: string;
    body: string;
}

interface Props {
    post: Post;
}

export default function Edit({ post }: Props) {
    return (
        <AppLayout>
            <Head title={`Edit ${post.title}`} />

            <Link href={`/posts/${post.id}`} className="text-xs text-zinc-500 hover:text-zinc-900">
                ← Back to post
            </Link>

            <h1 className="mt-4 mb-5 text-lg font-semibold">Edit post</h1>

            <PostForm action={`/posts/${post.id}`} method="put" post={post} submitLabel="Save changes" />
        </AppLayout>
    );
}
