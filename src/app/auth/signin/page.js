import SignInForm from "@/(auth)/SignInForm";

// This page reads searchParams (runtime data) — allow it to block for a
// full server render instead of requiring a prerenderable static shell.
export const instant = false;

export const metadata = {
  title: "Sign in",
  description: "Sign in to your account",
};

export default async function SignInPage({ searchParams }) {
  const params = await searchParams;
  const registered = params.registered === "1";
  return <SignInForm registered={registered} />;
}
