"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-clients";

function initialsOf(user) {
  const source = user?.name || user?.email || "?";
  const parts = String(source).trim().split(/\s+/);
  const initials =
    parts.length > 1
      ? parts[0][0] + parts[parts.length - 1][0]
      : parts[0].slice(0, 2);
  return initials.toUpperCase();
}

/**
 * Col-3 content of the header (also reused inside the mobile panel).
 * pending   → skeleton
 * signed out → [Sign up] [Login]
 * signed in  → (avatar) Name [Logout]
 */
export default function UserMenu() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  if (isPending) {
    return (
      <div
        aria-hidden="true"
        className="h-8 w-40 animate-pulse rounded-lg bg-gray-200 dark:bg-gray-800"
      />
    );
  }

  if (!session) {
    return (
      <div className="flex items-center gap-2">
        <Link
          href="/auth/signup"
          className="rounded-lg border border-gray-300 px-3 py-1.5 text-sm font-medium text-gray-700 transition hover:bg-gray-100 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800"
        >
          Sign up
        </Link>
        <Link
          href="/auth/signin"
          className="rounded-lg bg-emerald-600 px-3 py-1.5 text-sm font-semibold text-white transition hover:bg-emerald-700"
        >
          Login
        </Link>
      </div>
    );
  }

  const user = session.user;

  async function handleSignOut() {
    await authClient.signOut({
      fetchOptions: {
        onSuccess: () => router.push("/"),
      },
    });
  }

  return (
    <div className="flex items-center gap-3">
      <span
        aria-hidden="true"
        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-xs font-semibold text-white"
      >
        {initialsOf(user)}
      </span>
      <span
        className="hidden max-w-40 truncate text-sm font-medium text-gray-800 dark:text-gray-200 sm:inline"
        title={user.name || user.email}
      >
        {user.name || user.email}
      </span>
      <button
        type="button"
        onClick={handleSignOut}
        className="rounded-lg border border-gray-300 px-3 py-1.5 text-sm font-medium text-gray-700 transition hover:bg-gray-100 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800"
      >
        Logout
      </button>
    </div>
  );
}
