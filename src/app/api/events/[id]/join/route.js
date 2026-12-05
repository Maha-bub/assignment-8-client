import { ObjectId } from "mongodb";
import { auth } from "@/lib/auth";
import { getDb } from "@/lib/db";

function json(data, status = 200) {
  return Response.json(data, { status });
}

// Real server-side session validation (never trust cookie presence alone).
// DB unreachable -> null -> treated as signed out instead of a 500.
async function currentSession(request) {
  try {
    return await auth.api.getSession({ headers: request.headers });
  } catch (error) {
    // Next's internal prerender-bailout signal must propagate.
    if (String(error?.message).includes("bail out of prerendering")) {
      throw error;
    }
    console.error("[join] session lookup failed:", error.message);
    return null;
  }
}

// Is the current user already registered for this event?
// Anonymous or unknown -> { joined: false } (the details page stays public).
export async function GET(request, { params }) {
  try {
    const { id } = await params;
    const session = await currentSession(request);
    if (!session?.user || !ObjectId.isValid(id)) {
      return json({ joined: false });
    }

    const existing = await getDb("social-events")
      .collection("event_registrations")
      .findOne({ eventId: new ObjectId(id), userId: session.user.id });

    return json({ joined: Boolean(existing) });
  } catch (error) {
    if (String(error?.message).includes("bail out of prerendering")) {
      throw error;
    }
    console.error("[/api/events/:id/join GET] failed:", error.message);
    return json({ message: "Could not load join status" }, 503);
  }
}

// Join the event. Stores event + user data together.
export async function POST(request, { params }) {
  try {
    const { id } = await params;

    const session = await currentSession(request);
    if (!session?.user) {
      return json({ message: "Sign in to join this event" }, 401);
    }
    if (!ObjectId.isValid(id)) {
      return json({ message: "Event not found" }, 404);
    }

    const db = getDb("social-events");
    const eventObjectId = new ObjectId(id);

    const event = await db
      .collection("events")
      .findOne({ _id: eventObjectId });
    if (!event) {
      return json({ message: "Event not found" }, 404);
    }

    // Idempotent: joining twice is a no-op, not an error.
    const existing = await db.collection("event_registrations").findOne({
      eventId: eventObjectId,
      userId: session.user.id,
    });
    if (existing) {
      return json({ alreadyJoined: true });
    }

    await db.collection("event_registrations").insertOne({
      eventId: eventObjectId, // ref to the event
      userId: session.user.id, // ref to the user
      userEmail: session.user.email || "",
      eventTitle: event.title || "Untitled Event", // denormalized for listings
      joinedAt: new Date().toISOString(),
    });

    return json({ joined: true }, 201);
  } catch (error) {
    if (String(error?.message).includes("bail out of prerendering")) {
      throw error;
    }
    // Log server-side; never leak connection details to the client.
    console.error("[/api/events/:id/join POST] failed:", error.message);
    return json(
      { message: "Could not join this event. Please try again later." },
      503
    );
  }
}

// Leave the event: remove only this user's registration. The event document
// stays in place for everyone else.
export async function DELETE(request, { params }) {
  try {
    const { id } = await params;

    const session = await currentSession(request);
    if (!session?.user) {
      return json({ message: "Sign in to leave this event" }, 401);
    }
    if (!ObjectId.isValid(id)) {
      return json({ message: "Event not found" }, 404);
    }

    const db = getDb("social-events");
    const eventObjectId = new ObjectId(id);

    const result = await db.collection("event_registrations").deleteOne({
      eventId: eventObjectId,
      userId: session.user.id,
    });

    // Best-effort legacy cleanup: the in-app join flow writes registrations,
    // but older/Express-written events may still have a `participants` array.
    // A cleanup failure must not fail the leave itself.
    if (session.user.email) {
      try {
        await db
          .collection("events")
          .updateOne(
            { _id: eventObjectId },
            { $pull: { participants: session.user.email } }
          );
      } catch (cleanupError) {
        console.error(
          "[/api/events/:id/join DELETE] legacy participant cleanup failed:",
          cleanupError.message
        );
      }
    }

    return json({ left: true, removed: result.deletedCount > 0 });
  } catch (error) {
    if (String(error?.message).includes("bail out of prerendering")) {
      throw error;
    }
    console.error("[/api/events/:id/join DELETE] failed:", error.message);
    return json(
      { message: "Could not leave this event. Please try again later." },
      503
    );
  }
}
