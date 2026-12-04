import { Link, usePage } from '@inertiajs/react';
import type { ReactNode } from 'react';

interface SharedProps {
    user: { name: string; email: string } | null;
    [key: string]: unknown;
}

const tabs = [
    { label: 'Overview', href: '/dashboard' },
    { label: 'Posts', href: '/posts' },
    { label: 'Subscribers', href: '/subscribers' },
];

export default function AppLayout({ children }: { children: ReactNode }) {
    const { props, url } = usePage<SharedProps>();
    const user = props.user;
    const initials = (user?.name ?? '')
        .split(' ')
        .map((part) => part[0])
        .join('')
        .slice(0, 2)
        .toUpperCase();

    return (
        <div className="min-h-screen bg-[#fafafa] text-zinc-900">
            <header className="border-b border-zinc-200 bg-white">
                <div className="flex h-12 items-center justify-between px-5">
                    <div className="flex items-center gap-3 text-sm">
                        <span className="flex size-6 items-center justify-center rounded-md bg-zinc-900 text-[10px] font-bold text-white">
                            N
                        </span>
                        <span className="flex items-center gap-1.5 font-medium">
                            <span className="size-3.5 rounded-sm bg-amber-400" />
                            Side Projects
                        </span>
                    </div>

                    {user && (
                        <div className="flex items-center gap-4 text-xs text-zinc-500">
                            <span>{user.email}</span>
                            <Link href="/logout" method="post" as="button" className="hover:text-zinc-900">
                                Log out
                            </Link>
                            <span className="flex size-7 items-center justify-center rounded-full bg-zinc-900 text-[10px] font-semibold text-white">
                                {initials}
                            </span>
                        </div>
                    )}
                </div>

                <nav className="flex gap-5 px-5 text-xs">
                    {tabs.map((tab) => {
                        const active = url.startsWith(tab.href);

                        return (
                            <Link
                                key={tab.href}
                                href={tab.href}
                                className={`border-b-2 pb-2.5 ${active ? 'border-zinc-900 font-medium text-zinc-900' : 'border-transparent text-zinc-500 hover:text-zinc-900'}`}
                            >
                                {tab.label}
                            </Link>
                        );
                    })}
                </nav>
            </header>

            <main className="mx-auto max-w-3xl px-5 py-10">{children}</main>
        </div>
    );
}
