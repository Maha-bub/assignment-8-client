"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-clients";
import { safeNext, providerError } from "@/lib/safe-next";
import { Button } from "@heroui/react";
import { FcGoogle } from "react-icons/fc";
import toast from "react-hot-toast";

const inputClasses =
  "w-full rounded-lg border border-gray-300 bg-transparent px-3 py-2 text-sm text-gray-900 placeholder:text-gray-400 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500 dark:border-gray-700 dark:text-gray-100";

export default function SignInForm({ registered = false }) {
  const router = useRouter();
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  const { data: session } = authClient.useSession();

  // OAuth failures come back as ?error=... — surface them in the alert box.
  useEffect(() => {
    const providerMessage = providerError();
    if (providerMessage) {
      setError(providerMessage);
      toast.error(providerMessage, { id: "provider-error" });
    }
  }, []);

  // Arriving from a successful sign-up — confirm it with a toast too.
  useEffect(() => {
    if (registered) {
      toast.success("Account created — sign in to continue", {
        id: "registered",
      });
    }
  }, [registered]);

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
        const message = `${key.charAt(0).toUpperCase()}${key.slice(1)} is required`;
        setError(message);
        toast.error(message);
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
      const message = error.message || "Invalid email or password.";
      setError(message);
      toast.error(message);
      return;
    }

    form.reset();
    toast.success("Signed in successfully");
    router.push(safeNext());
  }
  async function handleGoogleSignIn() {
    setLoading(true);
    setError(null);

    try {
      // Success -> the better-auth client auto-navigates to Google's consent
      // screen (redirect fetch-plugin); failure -> returns { error }.
      const { error } = await authClient.signIn.social({
        provider: "google",
        callbackURL: safeNext(),
        // Return to this exact URL (next param included) on provider failure.
        errorCallbackURL: `/auth/signin${window.location.search}`,
      });

      if (error) {
        const message =
          error.message || "Google sign-in failed. Please try again.";
        setError(message);
        toast.error(message);
      }
    } catch (err) {
      const message = err.message || "Google sign-in failed. Please try again.";
      setError(message);
      toast.error(message);
    } finally {
      setLoading(false); // harmless on success — the page is navigating away
    }
  }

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
              placeholder="Enter your email"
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
              placeholder="Enter your password"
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
            <span className="text-sm text-gray-500">OR</span>
            <div className="flex-1 h-px bg-gray-300"></div>
          </div>
          <Button
            type="button"
            onPress={handleGoogleSignIn}
            isDisabled={loading}
            fullWidth
            variant="tertiary"
          >
            <FcGoogle size={20} />
            Sign in with Google
          </Button>
        </form>
      </div>
    </div>
  );
}
