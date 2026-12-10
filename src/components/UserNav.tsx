"use client";

import { useSession, signOut } from "next-auth/react";
import Link from "next/link";

export function UserNav() {
  const { data: session, status } = useSession();

  if (status === "loading") {
    return (
      <div className="flex items-center gap-2">
        <div className="h-8 w-8 rounded-full bg-slate-200 animate-pulse" />
        <div className="hidden h-4 w-16 rounded bg-slate-200 animate-pulse sm:block" />
      </div>
    );
  }

  if (!session?.user) {
    return (
      <div className="flex items-center gap-2">
        <Link
          href="/login"
          className="rounded-lg px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-100 hover:text-slate-950 transition-colors"
        >
          Log in
        </Link>
        <Link
          href="/register"
          className="rounded-lg bg-blue-600 px-3.5 py-1.5 text-sm font-semibold text-white shadow-xs hover:bg-blue-700 transition-colors"
        >
          Sign up
        </Link>
      </div>
    );
  }

  const name = (session.user.name || "").trim();
  const email = (session.user.email || "").trim();

  let initials = "U";
  if (name) {
    const parts = name.split(/\s+/);
    initials =
      parts.length > 1
        ? (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
        : parts[0].slice(0, 2).toUpperCase();
  } else if (email) {
    initials = email.slice(0, 2).toUpperCase();
  }

  const displayLabel = name || email || "Account";

  return (
    <div className="flex items-center gap-2 rounded-full border border-slate-200 bg-white py-1 pl-1.5 pr-1.5 shadow-2xs">
      <span
        className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-blue-600 text-xs font-bold uppercase text-white"
        title={email || displayLabel}
      >
        {initials}
      </span>
      <span className="hidden max-w-[140px] truncate text-xs font-semibold text-slate-800 sm:inline-block">
        {displayLabel}
      </span>
      <button
        type="button"
        onClick={() => signOut({ callbackUrl: "/" })}
        className="rounded-full px-2.5 py-1 text-xs font-medium text-slate-600 hover:bg-rose-50 hover:text-rose-600 transition-colors cursor-pointer"
      >
        Log out
      </button>
    </div>
  );
}