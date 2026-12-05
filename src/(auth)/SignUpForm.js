"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Alert, Button, Input, Label, TextField } from "@heroui/react";
import { authClient } from "@/lib/auth-clients";
import { safeNext, providerError } from "@/lib/safe-next";
import { FcGoogle } from "react-icons/fc";
import toast from "react-hot-toast";

const FIELD_LABELS = {
  name: "Name",
  email: "Email",
  password: "Password",
  confirmPassword: "Confirm password",
  image: "Profile image link",
};

function isValidImageUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

export default function SignUpForm() {
  const router = useRouter();
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const [imagePreview, setImagePreview] = useState(null);

  // OAuth failures come back as ?error=... — surface them in the alert box.
  useEffect(() => {
    const providerMessage = providerError();
    if (providerMessage) {
      setError(providerMessage);
      toast.error(providerMessage, { id: "provider-error" });
    }
  }, []);

  // Inline alert + toast, so the same message reaches the user both ways.
  function fail(message) {
    setError(message);
    toast.error(message);
  }

  // Live preview as soon as the pasted value is a valid http(s) URL
  function handleImageChange(e) {
    const value = e.target.value.trim();
    setImagePreview(isValidImageUrl(value) ? value : null);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const form = e.currentTarget;

    // 1. grab the form data (sync — before any await)
    const formData = new FormData(form);
    // 2. plain object via entries
    const values = Object.fromEntries(formData.entries());

    // 3. validate by iterating entries
    for (const [key, value] of formData.entries()) {
      if (typeof value === "string" && !value.trim()) {
        fail(`${FIELD_LABELS[key] || key} is required`);
        return;
      }
    }
    if (String(values.password).length < 8) {
      fail("Password must be at least 8 characters");
      return;
    }
    if (values.password !== values.confirmPassword) {
      fail("Passwords do not match");
      return;
    }

    if (!isValidImageUrl(String(values.image).trim())) {
      fail("Profile image link must be a valid http(s) URL");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const { error } = await authClient.signUp.email({
        name: values.name,
        email: values.email,
        password: values.password,
        image: String(values.image).trim(), // profile image link
      });

      if (error) {
        fail(error.message || "Something went wrong. Please try again.");
        return;
      }

      setImagePreview(null);
      form.reset();
      // Same id as SignInForm's toast so the message isn't duplicated when the
      // sign-in page picks it up after this redirect.
      toast.success("Account created — sign in to continue", {
        id: "registered",
      });
      // autoSignIn is disabled — send the user to sign in with their new account
      router.push("/auth/signin?registered=1");
    } catch (err) {
      fail(err.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }
  async function handleGoogleSignIn() {
    setLoading(true);
    setError(null);

    try {
      // Success -> the better-auth client auto-navigates to Google's consent
      // screen (redirect fetch-plugin); failure -> returns { error }.
      const { error } = await authClient.signIn.social({
        provider: "google",
        requestSignUp: true, // this is the sign-up page: explicit intent
        callbackURL: safeNext(),
        // Return to this exact URL (next param included) on provider failure.
        errorCallbackURL: `/auth/signup${window.location.search}`,
      });

      if (error) {
        fail(error.message || "Google sign-up failed. Please try again.");
      }
    } catch (err) {
      fail(err.message || "Google sign-up failed. Please try again.");
    } finally {
      setLoading(false); // harmless on success — the page is navigating away
    }
  }

  return (
    <div className="flex min-h-[70vh] items-center justify-center px-4 py-12">
      <div className="w-full max-w-md rounded-2xl border border-gray-200 bg-white p-8 shadow-sm dark:border-gray-800 dark:bg-gray-950">
        <h1 className="text-2xl font-semibold text-gray-900 dark:text-gray-100">
          Create your account
        </h1>
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
          Already have an account?{" "}
          <Link
            href="/auth/signin"
            className="font-medium text-emerald-600 hover:underline dark:text-emerald-400"
          >
            Sign in
          </Link>
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
          {error && (
            <Alert status="danger">
              <Alert.Indicator />
              <Alert.Content>
                <Alert.Description>{error}</Alert.Description>
              </Alert.Content>
            </Alert>
          )}

          <TextField name="name" isRequired fullWidth>
            <Label>Name</Label>
            <Input type="text" placeholder="Enter your name" autoComplete="name" />
          </TextField>

          <TextField name="email" isRequired fullWidth>
            <Label>Email</Label>
            <Input
              type="email"
              placeholder="Enter your email"
              autoComplete="email"
            />
          </TextField>

          <TextField name="password" isRequired fullWidth>
            <Label>Password</Label>
            <Input
              type="password"
              placeholder="At least 8 characters"
              autoComplete="new-password"
            />
          </TextField>

          <TextField name="confirmPassword" isRequired fullWidth>
            <Label>Confirm password</Label>
            <Input
              type="password"
              placeholder="Repeat your password"
              autoComplete="new-password"
            />
          </TextField>

          {/* Profile image — a link to the avatar image */}
          <div className="space-y-1.5">
            <TextField name="image" isRequired fullWidth>
              <Label>Profile image link</Label>
              <Input
                type="url"
                placeholder="Enter a valid image link"
                autoComplete="url"
                onChange={handleImageChange}
              />
            </TextField>
            <div className="flex items-center gap-3">
              {imagePreview && (
                // eslint-disable-next-line @next/next/no-img-element -- user-supplied remote URL; arbitrary domains aren't configured in next/image remotePatterns
                <img
                  src={imagePreview}
                  alt="Profile preview"
                  onError={() => setImagePreview(null)}
                  className="h-16 w-16 shrink-0 rounded-full border border-gray-200 object-cover dark:border-gray-700"
                />
              )}
              <span className="text-xs text-gray-400 dark:text-gray-500">
                Paste a direct link to your avatar image (JPG, PNG or GIF). Shown
                next to your name in the header.
              </span>
            </div>
          </div>

          <Button
            type="submit"
            fullWidth
            isPending={loading}
            isDisabled={loading}
          >
            {loading ? "Creating account…" : "Sign up"}
          </Button>

          <div className="flex items-center gap-2 my-2">
            <div className="flex-1 h-px bg-gray-300"></div>
            <span className="text-sm text-gray-500">অথবা</span>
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
            Sign up with Google
          </Button>
        </form>
      </div>
    </div>
  );
}
