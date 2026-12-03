import { createAuthClient } from "better-auth/react";

// baseURL is optional — same-origin is used when NEXT_PUBLIC_APP_URL is unset.
const baseURL = process.env.NEXT_PUBLIC_APP_URL;

export const authClient = createAuthClient(
  baseURL ? { baseURL } : {}
);

// Single client instance: derive everything from `authClient` so session
// state stays shared across all usages.
export const { signIn, signUp, signOut, useSession, updateUser } = authClient;
