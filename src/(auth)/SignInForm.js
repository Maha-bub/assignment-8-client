"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-clients";
import { Button } from "@heroui/react";
import { Icon } from "lucide-react";
import { FcGoogle } from "react-icons/fc";

const inputClasses =
  "w-full rounded-lg border border-gray-300 bg-transparent px-3 py-2 text-sm text-gray-900 placeholder:text-gray-400 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500 dark:border-gray-700 dark:text-gray-100";


function safeNext() {
  const next = new URLSearchParams(window.location.search).get("next");
  // Require a same-site path: blocks "//evil.com" and absolute URLs.
  return next && next.startsWith("/") && !next.startsWith("//") ? next : "/";
}

export default function SignInForm({ registered = false }) {
  const router = useRouter();
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  const { data: session } = authClient.useSession();

  // Already signed in? Continue to the page they wanted (or home).
  useEffect(() => {
    if (session) {
      router.replace(safeNext());
    }
  }, [session, router]);

  async function handleSubmit(e) {
    e.preventDefault();
    const form = e.currentTarget;

    // 1. grab the form data (sync — before any await)
    const formData = new FormData(form);
    // 2. plain object via entries
    const values = Object.fromEntries(formData.entries());

    // 3. validate by iterating entries
    for (const [key, value] of formData.entries()) {
      if (!String(value).trim()) {
        setError(`${key} is required`);
        return;
      }
    }

    setLoading(true);
    setError(null);

    const { error } = await authClient.signIn.email({
      email: values.email,
      password: values.password,
    });

    setLoading(false);

    if (error) {
      setError(error.message || "Invalid email or password.");
      return;
    }

    form.reset();
    router.push(safeNext());
  }
  const handleGoogleSignIn = async () => {
    try {
      setLoading(true);
      setError(null);

      await authClient.signIn.social({
        provider: "google",
        callbackURL: safeNext(),
      });

    } catch (error) {
      console.error("Google Sign In Error:", error);
      setError(error.message || "Google sign-in failed.");
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-[70vh] items-center justify-center px-4 py-12">
      <div className="w-full max-w-md rounded-2xl border border-gray-200 bg-white p-8 shadow-sm dark:border-gray-800 dark:bg-gray-950">
        <h1 className="text-2xl font-semibold text-gray-900 dark:text-gray-100">
          Welcome back
        </h1>
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
          No account yet?{" "}
          <Link
            href="/auth/signup"
            className="font-medium text-emerald-600 hover:underline dark:text-emerald-400"
          >
            Sign up
          </Link>
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
          {registered && !error && (
            <div
              role="status"
              className="rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300"
            >
              Account created — sign in to continue.
            </div>
          )}

          {error && (
            <div
              role="alert"
              className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-950 dark:text-red-300"
            >
              {error}
            </div>
          )}

          <label className="block space-y-1.5">
            <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
              Email
            </span>
            <input
              type="email"
              name="email"
              placeholder="jane@example.com"
              autoComplete="email"
              className={inputClasses}
            />
          </label>

          <label className="block space-y-1.5">
            <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
              Password
            </span>
            <input
              type="password"
              name="password"
              placeholder="Your password"
              autoComplete="current-password"
              className={inputClasses}
            />
          </label>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? "Signing in…" : "Login"}
          </button>
          <div className="flex items-center gap-2 my-2">
            <div className="flex-1 h-px bg-gray-300"></div>
            <span className="text-sm text-gray-500">অথবা</span>
            <div className="flex-1 h-px bg-gray-300"></div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 w-full max-w-md m-auto gap-3">
            <Button
              type="button"
              onPress={handleGoogleSignIn}
              isDisabled={loading}
              className="w-full flex items-center justify-center gap-2"
              variant="tertiary"
            >
              <FcGoogle size={20} />
              Sign in with Google
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
