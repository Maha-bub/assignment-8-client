"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Alert, Button, Input, Label, TextField } from "@heroui/react";
import { authClient } from "@/lib/auth-clients";
import { Icon } from "lucide-react";
import { FcGoogle } from "react-icons/fc";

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
        setError(`${FIELD_LABELS[key] || key} is required`);
        return;
      }
    }
    if (String(values.password).length < 8) {
      setError("Password must be at least 8 characters");
      return;
    }
    if (values.password !== values.confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    if (!isValidImageUrl(String(values.image).trim())) {
      setError("Profile image link must be a valid http(s) URL");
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
        setError(error.message || "Something went wrong. Please try again.");
        return;
      }

      setImagePreview(null);
      form.reset();
      // autoSignIn is disabled — send the user to sign in with their new account
      router.push("/auth/signin?registered=1");
    } catch (err) {
      setError(err.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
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
            <Input type="text" placeholder="Jane Doe" autoComplete="name" />
          </TextField>

          <TextField name="email" isRequired fullWidth>
            <Label>Email</Label>
            <Input
              type="email"
              placeholder="jane@example.com"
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
                placeholder="https://example.com/avatar.jpg"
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
