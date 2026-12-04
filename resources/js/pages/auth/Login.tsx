import { Form, Head } from '@inertiajs/react';

export default function Login() {
    return (
        <>
            <Head title="Log in" />

            <div className="flex min-h-screen items-center justify-center bg-[#fafafa] px-6 text-zinc-900">
                <div className="w-full max-w-sm">
                    <div className="mb-8 flex flex-col items-center gap-3 text-center">
                        <span className="flex size-10 items-center justify-center rounded-lg bg-amber-400 text-lg font-bold">
                            N
                        </span>
                        <h1 className="text-lg font-semibold">Log in to Newsletter</h1>
                        <p className="text-sm text-zinc-500">Enter your email and password below.</p>
                    </div>

                    <Form
                        action="/login"
                        method="post"
                        resetOnError={['password']}
                        className="flex flex-col gap-4 rounded-xl border border-zinc-200 bg-white p-6 shadow-xs"
                    >
                        {({ errors, processing }) => (
                            <>
                                <label className="flex flex-col gap-1.5 text-sm font-medium">
                                    Email
                                    <input
                                        type="email"
                                        name="email"
                                        autoComplete="email"
                                        autoFocus
                                        required
                                        className="rounded-md border border-zinc-300 px-3 py-2 font-normal outline-none focus:border-zinc-900"
                                    />
                                    {errors.email && (
                                        <span className="text-xs font-normal text-red-600">{errors.email}</span>
                                    )}
                                </label>

                                <label className="flex flex-col gap-1.5 text-sm font-medium">
                                    Password
                                    <input
                                        type="password"
                                        name="password"
                                        autoComplete="current-password"
                                        required
                                        className="rounded-md border border-zinc-300 px-3 py-2 font-normal outline-none focus:border-zinc-900"
                                    />
                                    {errors.password && (
                                        <span className="text-xs font-normal text-red-600">{errors.password}</span>
                                    )}
                                </label>

                                <label className="flex items-center gap-2 text-sm text-zinc-600">
                                    <input type="checkbox" name="remember" value="true" className="accent-zinc-900" />
                                    Remember me
                                </label>

                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="rounded-md bg-zinc-900 py-2 text-sm font-medium text-white hover:bg-zinc-700 disabled:opacity-50"
                                >
                                    {processing ? 'Logging in…' : 'Log in'}
                                </button>
                            </>
                        )}
                    </Form>
                </div>
            </div>
        </>
    );
}
