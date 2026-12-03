import { getDb } from "@/lib/db";

// Data contract: `events.date` is a date-only ISO string ("YYYY-MM-DD" —
// what <input type="date"> produces). Lexicographic comparison on that
// format is chronological, so $gte + sort({ date: 1 }) work directly and
// today's events are included. If the Create Event Page later stores BSON
// Date objects instead, swap `$gte: today` for `$gte: new Date()` — one line.
export async function GET() {
  try {
    // The Express server (POST /event) writes into the `social-events`
    // database explicitly — read the same one or events won't show up here.
    const db = getDb("social-events");
    const today = new Date().toISOString().slice(0, 10);

    const events = await db
      .collection("events")
      .find({ date: { $gte: today } }) // upcoming only (today or later)
      .sort({ date: 1 }) // soonest first
      .limit(6) // requirement: 6 most recent upcoming events
      .toArray();

    return Response.json(
      events.map(({ _id, ...event }) => ({ ...event, _id: _id.toString() }))
    );
  } catch (error) {
    // Log server-side; never leak connection details to the client.
    console.error("[/api/events] failed:", error.message);
    return Response.json(
      { message: "Could not load events. Please try again later." },
      { status: 503 }
    );
  }
}
