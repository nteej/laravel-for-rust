import { Form } from '@inertiajs/react';

interface Props {
    action: string;
    method: 'post' | 'put';
    post?: { title: string; body: string };
    submitLabel: string;
}

export default function PostForm({ action, method, post, submitLabel }: Props) {
    return (
        <Form action={action} method={method} className="rounded-lg border border-zinc-200 bg-white p-4 text-xs">
            {({ errors, processing }) => (
                <div className="flex flex-col gap-4">
                    <label className="flex flex-col gap-1.5">
                        <span className="font-medium text-zinc-600">Title</span>
                        <input
                            type="text"
                            name="title"
                            defaultValue={post?.title}
                            placeholder="Introducing Laravel for Rust"
                            autoFocus
                            className="rounded-md border border-zinc-300 px-3 py-2 text-sm outline-none focus:border-zinc-900"
                        />
                        {errors.title && <span className="text-red-600">{errors.title}</span>}
                    </label>

                    <label className="flex flex-col gap-1.5">
                        <span className="font-medium text-zinc-600">Body</span>
                        <textarea
                            name="body"
                            defaultValue={post?.body}
                            rows={12}
                            className="rounded-md border border-zinc-300 px-3 py-2 text-sm leading-relaxed outline-none focus:border-zinc-900"
                        />
                        {errors.body && <span className="text-red-600">{errors.body}</span>}
                    </label>

                    <div className="flex justify-end">
                        <button
                            type="submit"
                            disabled={processing}
                            className="rounded-md bg-zinc-900 px-4 py-1.5 text-xs font-medium text-white hover:bg-zinc-700 disabled:opacity-50"
                        >
                            {submitLabel}
                        </button>
                    </div>
                </div>
            )}
        </Form>
    );
}
