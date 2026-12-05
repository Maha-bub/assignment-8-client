// Shared by the sign-in / sign-up forms.

// Where to go after auth: `?next=/path` (validated) or home.
// window.location is read client-side on purpose — useSearchParams()
// would require a Suspense boundary under Cache Components.
export function safeNext() {
  const next = new URLSearchParams(window.location.search).get("next");
  // Require a same-site path: blocks "//evil.com" and absolute URLs.
  return next && next.startsWith("/") && !next.startsWith("//") ? next : "/";
}

// Better Auth redirects back to errorCallbackURL with ?error=...&error_description=...
// after a failed/cancelled OAuth round-trip — turn that into a display message.
export function providerError() {
  const params = new URLSearchParams(window.location.search);
  const code = params.get("error");
  if (!code) return null;
  if (code === "access_denied") return "Google sign-in was cancelled.";
  return (
    params.get("error_description") || "Google sign-in failed. Please try again."
  );
}
