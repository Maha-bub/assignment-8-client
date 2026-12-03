import { ObjectId } from "mongodb";
import { getDb } from "@/lib/db";

// Single-event read for the /events/[id] details page.
// Same data contract as GET /api/events: `social-events` database,
// `events` collection, `_id` serialized to a string for the client.
export async function GET(request, { params }) {
  try {
    const { id } = await params;

    // Malformed id -> 404 without touching the database.
    if (!ObjectId.isValid(id)) {
      return Response.json({ message: "Event not found" }, { status: 404 });
    }

    const db = getDb("social-events");
    const event = await db
      .collection("events")
      .findOne({ _id: new ObjectId(id) });

    if (!event) {
      return Response.json({ message: "Event not found" }, { status: 404 });
    }

    const { _id, ...rest } = event;
    return Response.json({ ...rest, _id: _id.toString() });
  } catch (error) {
    // Log server-side; never leak connection details to the client.
    console.error("[/api/events/[id]] failed:", error.message);
    return Response.json(
      { message: "Could not load this event. Please try again later." },
      { status: 503 }
    );
  }
}
