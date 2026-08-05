"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession, signIn, signOut } from "next-auth/react";

const links = [
  { href: "/", label: "Dashboard" },
  { href: "/subs", label: "Subs" },
  { href: "/history", label: "History" },
  { href: "/players", label: "Players" },
];

export function NavBar() {
  const pathname = usePathname();
  const { data: session, status } = useSession();

  return (
    <header className="sticky top-0 z-10 border-b border-gray-200 bg-white/80 backdrop-blur">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-3">
        <div className="flex items-center gap-8">
          <Link href="/" className="flex items-center gap-2 font-semibold">
            <span className="text-xl">⚽</span>
            <span>Football Organiser</span>
          </Link>
          <nav className="hidden items-center gap-1 sm:flex">
            {links.map((link) => {
              const active =
                link.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
                    active
                      ? "bg-green-100 text-green-800"
                      : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="text-sm">
          {status === "loading" ? (
            <span className="text-gray-400">…</span>
          ) : session?.user ? (
            <div className="flex items-center gap-3">
              <span className="hidden text-gray-600 sm:inline">
                {session.user.name ?? session.user.email}
              </span>
              <button
                onClick={() => signOut()}
                className="rounded-md border border-gray-300 px-3 py-1.5 font-medium text-gray-700 hover:bg-gray-50"
              >
                Sign out
              </button>
            </div>
          ) : (
            <button
              onClick={() => signIn()}
              className="rounded-md bg-green-600 px-3 py-1.5 font-medium text-white hover:bg-green-700"
            >
              Sign in
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
