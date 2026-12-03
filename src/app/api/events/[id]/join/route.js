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
    // Log server-side; never leak connection details to the client.
    console.error("[/api/events/:id/join POST] failed:", error.message);
    return json(
      { message: "Could not join this event. Please try again later." },
      { status: 503 }
    );
  }
}
