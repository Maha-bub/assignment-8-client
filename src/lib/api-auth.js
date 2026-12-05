import { auth } from "@/lib/auth";

// Resolve the caller from either a Better Auth session cookie or a JWT
// `Authorization: Bearer <token>` header.
//
// - Browser requests keep using the session cookie.
// - API clients can send a JWT obtained from `GET /api/auth/token`.
//
// Returns `{ id, email }` for a valid caller, or `null`. An `Authorization`
// header is authoritative: if it is present but invalid, the request is
// treated as unauthenticated instead of silently falling back to a cookie.
export async function getAuthUser(request) {
  const authorization = request.headers.get("authorization");

  if (authorization) {
    const match = authorization.match(/^Bearer\s+(\S+)$/i);
    if (!match) return null;

    try {
      const { payload } = await auth.api.verifyJWT({
        body: { token: match[1] },
      });

      if (!payload?.sub) return null;

      return {
        id: payload.sub,
        email: typeof payload.email === "string" ? payload.email : "",
      };
    } catch (error) {
      // Next's internal prerender-bailout signal must propagate.
      if (String(error?.message).includes("bail out of prerendering")) {
        throw error;
      }
      console.error("[api-auth] JWT verification failed:", error.message);
      return null;
    }
  }

  try {
    const session = await auth.api.getSession({ headers: request.headers });
    if (!session?.user) return null;

    return {
      id: session.user.id,
      email: session.user.email || "",
    };
  } catch (error) {
    // DB unreachable -> treated as signed out instead of a 500.
    if (String(error?.message).includes("bail out of prerendering")) {
      throw error;
    }
    console.error("[api-auth] session lookup failed:", error.message);
    return null;
  }
}
