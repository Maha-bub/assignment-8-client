
"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  PlusCircle,
  CalendarDays,
  Users,
  LogOut,
  ChevronDown,
  Loader2,
} from "lucide-react";

import { authClient } from "@/lib/auth-clients";
import Image from "next/image";

const USER_MENU_LINKS = [
  {
    href: "/events/create",
    label: "Create Event",
    icon: PlusCircle,
  },
  {
    href: "/events/manage",
    label: "Manage Events",
    icon: CalendarDays,
  },
  {
    href: "/events/joined",
    label: "Joined Events",
    icon: Users,
  },
];

function initialsOf(user) {
  const source = user?.name || user?.email || "?";
  const parts = String(source).trim().split(/\s+/);

  const initials =
    parts.length > 1
      ? parts[0][0] + parts[parts.length - 1][0]
      : parts[0].slice(0, 2);

  return initials.toUpperCase();
}

export default function UserMenu() {
  const router = useRouter();

  const [menuOpen, setMenuOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const { data: session, isPending } =
    authClient.useSession();

  // Loading state
  if (isPending) {
    return (
      <div className="h-9 w-36 animate-pulse rounded-full bg-gray-200 dark:bg-gray-800" />
    );
  }

  // Guest user
  if (!session) {
    return (
      <div className="flex items-center gap-2">
        <Link
          href="/auth/signup"
          className="rounded-full border border-gray-300 px-4 py-2 text-sm font-semibold text-gray-700 transition hover:border-emerald-500 hover:bg-emerald-50 hover:text-emerald-700 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-emerald-500/10"
        >
          Sign up
        </Link>

        <Link
          href="/auth/signin"
          className="rounded-full bg-linear-to-r from-emerald-500 to-teal-600 px-5 py-2 text-sm font-semibold text-white shadow-md shadow-emerald-500/20 transition hover:-translate-y-0.5 hover:shadow-lg"
        >
          Login
        </Link>
      </div>
    );
  }

  const user = session.user;
  const displayName = user.name || user.email;

  async function handleSignOut() {
    try {
      setLoading(true);

      await authClient.signOut({
        fetchOptions: {
          onSuccess: () => {
            setMenuOpen(false);
            router.push("/");
            router.refresh();
          },
        },
      });
    } catch (error) {
      console.error("Sign out failed:", error);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="relative">

      {/* Profile Button */}
      <button
        type="button"
        onClick={() => setMenuOpen((prev) => !prev)}
        aria-expanded={menuOpen}
        aria-label="Open profile menu"
        title={displayName}
        className="group flex items-center gap-2 rounded-full border border-gray-200 bg-white p-1 pr-3 transition-all duration-300 hover:border-emerald-400 hover:bg-emerald-50 dark:border-gray-700 dark:bg-gray-900 dark:hover:bg-emerald-500/10"
      >
        {/* Avatar */}
        {user.image ? (
          <Image
            src={user.image}
            alt={displayName}
            width={36}
            height={36}
            className="h-9 w-9 rounded-full object-cover"
          />
        ) : (
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-linear-to-br from-emerald-500 to-teal-600 text-xs font-bold text-white">
            {initialsOf(user)}
          </span>
        )}

        {/* Display Name */}
        <span className="hidden max-w-32 truncate text-sm font-semibold text-gray-700 dark:text-gray-200 sm:block">
          {displayName}
        </span>

        <ChevronDown
          size={15}
          className={`text-gray-500 transition-transform duration-300 ${menuOpen ? "rotate-180" : ""
            }`}
        />
      </button>

      {/* Profile Dropdown */}
      {menuOpen && (
        <>
          {/* Outside Click Overlay */}
          <button
            type="button"
            aria-label="Close profile menu"
            className="fixed inset-0 z-40 cursor-default"
            onClick={() => setMenuOpen(false)}
          />

          <div className="absolute right-0 top-full z-50 mt-3 w-64 overflow-hidden rounded-2xl border border-gray-200 bg-white p-2 shadow-xl shadow-gray-900/10 dark:border-gray-700 dark:bg-[#10251f]">

            {/* User Information */}
            <div className="border-b border-gray-100 px-3 py-3 dark:border-gray-700">
              <div className="flex items-center gap-3">

                {user.image ? (
                  <Image
                    src={user.image}
                    alt={displayName}
                    height={30}
                    width={30}
                    className="h-10 w-10 rounded-full object-cover"
                  />
                ) : (
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-100 text-sm font-bold text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400">
                    {initialsOf(user)}
                  </div>
                )}

                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-gray-900 dark:text-white">
                    {displayName}
                  </p>

                  <p className="truncate text-xs text-gray-500 dark:text-gray-400">
                    {user.email}
                  </p>
                </div>

              </div>
            </div>

            {/* Navigation Links */}
            <div className="space-y-1 py-2">
              {USER_MENU_LINKS.map((item) => {
                const Icon = item.icon;

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-gray-700 transition-all hover:bg-emerald-50 hover:text-emerald-700 dark:text-gray-300 dark:hover:bg-emerald-500/10 dark:hover:text-emerald-400"
                  >
                    <Icon size={18} strokeWidth={1.8} />
                    {item.label}
                  </Link>
                );
              })}
            </div>

            {/* Logout */}
            <div className="border-t border-gray-100 pt-2 dark:border-gray-700">
              <button
                type="button"
                onClick={handleSignOut}
                disabled={loading}
                className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-rose-600 transition hover:bg-rose-50 disabled:opacity-50 dark:hover:bg-rose-500/10"
              >
                {loading ? (
                  <Loader2 size={18} className="animate-spin" />
                ) : (
                  <LogOut size={18} />
                )}

                {loading ? "Signing out..." : "Logout"}
              </button>
            </div>

          </div>
        </>
      )}
    </div>
  );
}
