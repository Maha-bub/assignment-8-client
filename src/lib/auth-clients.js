import { jwtClient } from "better-auth/client/plugins";
import { createAuthClient } from "better-auth/react";

const baseURL = process.env.NEXT_PUBLIC_APP_URL;

export const authClient = createAuthClient({
  ...(baseURL ? { baseURL } : {}),
  plugins: [jwtClient()],
});

export const { signIn, signUp, signOut, useSession, updateUser } = authClient;
