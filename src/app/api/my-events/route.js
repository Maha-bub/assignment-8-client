import { getAuthUser } from "@/lib/api-auth";
import { getDb } from "@/lib/db";

// Events the current user has joined, sorted by event date (latest first).
// The /joined page is proxy-gated, but this handler re-validates itself —
// API routes are never trusted on the client's word alone.
export async function GET(request) {
  try {
    // Real authentication: session cookie or JWT Bearer token. NOTE:
    // accessing request.headers is what tells Next this route can't be
    // prerendered — that internal "bail out" signal must propagate, so only
    // genuine auth errors are swallowed inside getAuthUser().
    const user = await getAuthUser(request);

    if (!user) {
      return Response.json({ message: "Sign in to view joined events" }, { status: 401 });
    }

    const db = getDb("social-events");

    const registrations = await db
      .collection("event_registrations")
      .find({ userId: user.id })
      .toArray();

    if (registrations.length === 0) {
      return Response.json([]);
    }

    const eventIds = registrations.map((reg) => reg.eventId);
    const joinedAtByEvent = new Map(
      registrations.map((reg) => [String(reg.eventId), reg.joinedAt])
    );

    // Inner join: events deleted since the user joined are dropped.
    // `date` is a "YYYY-MM-DD" string, so descending string sort = latest first.
    const events = await db
      .collection("events")
      .find({ _id: { $in: eventIds } })
      .sort({ date: -1 })
      .toArray();

    return Response.json(
      events.map(({ _id, ...event }) => ({
        ...event,
        _id: _id.toString(),
        joinedAt: joinedAtByEvent.get(_id.toString()) || null,
      }))
    );
  } catch (error) {
    // Next's internal prerender-bailout signal must never be swallowed,
    // or this route could get baked as a static error response.
    if (String(error?.message).includes("bail out of prerendering")) {
      throw error;
    }
    // Log server-side; never leak connection details to the client.
    console.error("[/api/my-events] failed:", error.message);
    return Response.json(
      { message: "Could not load your joined events. Please try again later." },
      { status: 503 }
    );
  }
}
