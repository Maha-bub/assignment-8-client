
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import UserMenu from "@/auth/UserMenu";

const NAV_LINKS = [
  { href: "/events", label: "Upcoming Events" },
  { href: "/add-events", label: "Create Event" },
  
  { href: "/manage", label: "Manage Events" },
  { href: "/joined", label: "Joined Event" },
  
];
function Logo() {
  return (
    <Link
      href="/"
      className="flex shrink-0 items-center gap-2.5 text-gray-900 dark:text-white"
      aria-label="Social Development Events Platform Home"
    >
      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-md shadow-emerald-500/20">
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="h-6 w-6"
          aria-hidden="true"
        >
          <path d="M12 21s-8-4.5-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 6.5-8 11-8 11Z" />
          <path d="M8 12h2l1.2-2.5L13 15l1.2-3H16" />
        </svg>
      </div>

      <span className="text-base font-bold tracking-tight sm:text-lg">
        Social<span className="text-emerald-600 dark:text-emerald-400">Connect</span>
      </span>
    </Link>
  );
}

function NavLinks({ onNavigate, className = "" }) {
  const pathname = usePathname();

  return (
    <nav className={className} aria-label="Main navigation">
      {NAV_LINKS.map((link) => {
        const isActive =
          pathname === link.href ||
          (link.href !== "/" && pathname.startsWith(link.href));

        return (
          <Link
            key={link.href}
            href={link.href}
            onClick={onNavigate}
            aria-current={isActive ? "page" : undefined}
            className={`rounded-lg px-3 py-2 text-sm font-medium transition ${isActive
              ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400"
              : "text-gray-600 hover:bg-gray-100 hover:text-gray-900 dark:text-gray-300 dark:hover:bg-gray-800 dark:hover:text-white"
              }`}
          >
            {link.label}
          </Link>
        );
      })}
    </nav>
  );
}

export default function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  // Close mobile menu when route changes
  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  return (
    <header className="sticky top-0 z-50 border-b border-gray-200/80 bg-background/90 backdrop-blur-xl dark:border-gray-800">
      <div className="mx-auto grid h-16 max-w-7xl grid-cols-[1fr_auto] items-center gap-4 px-4 sm:px-6 lg:grid-cols-[1fr_auto_1fr]">

        {/* Column 1: Logo */}
        <div className="flex items-center">
          <Logo />
        </div>

        {/* Column 2: Desktop Navigation */}
        <NavLinks className="hidden items-center justify-center gap-1 lg:flex" />

        {/* Column 3: User Menu & Mobile Toggle */}
        <div className="flex items-center justify-end gap-3">
          <div className="hidden lg:flex">
            <UserMenu />
          </div>

          <button
            type="button"
            onClick={() => setOpen((value) => !value)}
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            aria-controls="mobile-navigation"
            className="rounded-lg border border-gray-300 p-2 text-gray-700 transition hover:bg-gray-100 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800 lg:hidden"
          >
            {open ? (
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                className="h-5 w-5"
                aria-hidden="true"
              >
                <path d="M6 6l12 12M18 6L6 18" />
              </svg>
            ) : (
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                className="h-5 w-5"
                aria-hidden="true"
              >
                <path d="M4 7h16M4 12h16M4 17h16" />
              </svg>
            )}
          </button>
        </div>
      </div>

      {/* Mobile Navigation */}
      {open && (
        <div
          id="mobile-navigation"
          className="border-t border-gray-200 bg-background px-4 py-4 dark:border-gray-800 lg:hidden"
        >
          <NavLinks className="flex flex-col gap-1" />

          <div className="mt-4 border-t border-gray-200 pt-4 dark:border-gray-800">
            <UserMenu />
          </div>
        </div>
      )}
    </header>
  );
}
