"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import UserMenu from "@/auth/UserMenu";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

function Logo() {
  return (
    <Link
      href="/"
      className="flex items-center gap-2 text-gray-900 dark:text-gray-100"
      aria-label="Home"
    >
      {/* Custom mark — swap this SVG and the wordmark below for your brand */}
      <svg
        viewBox="0 0 32 32"
        fill="none"
        aria-hidden="true"
        className="h-8 w-8 text-emerald-600 dark:text-emerald-400"
      >
        <path
          d="M16 4l10 4v7c0 6-4.2 10.4-10 12.5C10.2 25.4 6 21 6 15V8l10-4z"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <path
          d="M11.5 15.8l3 3 6-6.4"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <span className="text-lg font-semibold tracking-tight">AuthApp</span>
    </Link>
  );
}

function NavLinks({ onNavigate, className = "" }) {
  return (
    <nav className={className} aria-label="Main">
      {NAV_LINKS.map((link) => (
        <Link
          key={link.href}
          href={link.href}
          onClick={onNavigate}
          className="rounded-lg px-3 py-2 text-sm font-medium text-gray-600 transition hover:bg-gray-100 hover:text-gray-900 dark:text-gray-300 dark:hover:bg-gray-800 dark:hover:text-white"
        >
          {link.label}
        </Link>
      ))}
    </nav>
  );
}

export default function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [prevPathname, setPrevPathname] = useState(pathname);

  // Close the mobile panel on navigation (incl. browser back/forward).
  // Guarded render-phase update: https://react.dev/reference/react/useState#storing-information-from-previous-renders
  if (prevPathname !== pathname) {
    setPrevPathname(pathname);
    setOpen(false);
  }

  return (
    <header className="sticky top-0 z-50 border-b border-gray-200 bg-background/90 backdrop-blur dark:border-gray-800">
      <div className="mx-auto grid h-16 max-w-6xl grid-cols-[auto_1fr_auto] items-center gap-4 px-4">
        {/* Col 1 — logo */}
        <Logo />

        {/* Col 2 — nav links (desktop, centered) */}
        <NavLinks className="hidden justify-center gap-1 md:flex" />

        {/* Col 3 — auth actions / user data (desktop) + hamburger (mobile) */}
        <div className="flex items-center justify-end gap-2">
          <div className="hidden md:flex">
            <UserMenu />
          </div>
          <button
            type="button"
            onClick={() => setOpen((value) => !value)}
            aria-label="Toggle menu"
            aria-expanded={open}
            className="rounded-lg border border-gray-300 p-2 text-gray-700 transition hover:bg-gray-100 md:hidden dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800"
          >
            {open ? (
              /* X icon */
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
              /* hamburger icon */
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

      {/* Mobile panel — nav links + same col-3 content */}
      {open && (
        <div className="border-t border-gray-200 px-4 py-3 md:hidden dark:border-gray-800">
          <NavLinks
            onNavigate={() => setOpen(false)}
            className="flex flex-col gap-1"
          />
          <div className="mt-3 border-t border-gray-200 pt-3 dark:border-gray-800">
            <UserMenu />
          </div>
        </div>
      )}
    </header>
  );
}
