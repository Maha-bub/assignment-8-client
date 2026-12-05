import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { getSessionCookie } from "better-auth/cookies";

function toSignIn(request) {
    const signInUrl = new URL("/auth/signin", request.url);
    // Preserve the destination so safeNext() can return the user there.
    signInUrl.searchParams.set("next", request.nextUrl.pathname);
    return NextResponse.redirect(signInUrl);
}

export async function proxy(request) {
   
    if (!getSessionCookie(request)) {
        return toSignIn(request);
    }

    try {
        const session = await auth.api.getSession({
            headers: request.headers,
        });

        if (!session) {
            return toSignIn(request);
        }
    } catch {
        return toSignIn(request);
    }

        return NextResponse.next();
}

export const config = {
       matcher: ["/create", "/manage", "/manage/:path*", "/joined"],
};
