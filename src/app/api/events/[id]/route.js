import { ObjectId } from "mongodb";
import { auth } from "@/lib/auth";
import { getDb } from "@/lib/db";

function json(data, status = 200) {
  return Response.json(data, { status });
}

function serializeEvent({ _id, ...event }) {
  return { ...event, _id: _id.toString() };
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
    console.error("[/api/events/[id]] session lookup failed:", error.message);
    return null;
  }
}

// Keep the same validation the create form uses, but allow past dates so an
// existing event can still be edited after it has happened.
function validateEventInput(body) {
  const values = {};
  const errors = {};

  const title = String(body.title ?? "").trim();
  if (!title) errors.title = "Event title is required";
  else if (title.length < 5) errors.title = "Title must be at least 5 characters";
  else if (title.length > 100) errors.title = "Title must be 100 characters or fewer";
  values.title = title;

  const image = String(body.image ?? "").trim();
  if (!image) {
    errors.image = "Image link is required";
  } else {
    try {
      const url = new URL(image);
      if (!["http:", "https:"].includes(url.protocol)) {
        errors.image = "Enter a valid image URL";
      }
    } catch {
      errors.image = "Enter a valid image URL";
    }
  }
  values.image = image;

  const category = String(body.category ?? "").trim();
  if (!category) errors.category = "Please select a category";
  values.category = category;

  const date = String(body.date ?? "").trim();
  if (!date) {
    errors.date = "Event date is required";
  } else {
    const parsed = new Date(`${date}T00:00:00Z`);
    if (
      !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
      Number.isNaN(parsed.getTime()) ||
      parsed.toISOString().slice(0, 10) !== date
    ) {
      errors.date = "Enter a valid date";
    }
  }
  values.date = date;

  values.time = String(body.time ?? "").trim();

  const location = String(body.location ?? "").trim();
  if (!location) errors.location = "Event location is required";
  else if (location.length > 150) errors.location = "Location must be 150 characters or fewer";
  values.location = location;

  const description = String(body.description ?? "").trim();
  if (!description) errors.description = "Description is required";
  else if (description.length < 20) errors.description = "Description must be at least 20 characters";
  else if (description.length > 2000) errors.description = "Description must be 2000 characters or fewer";
  values.description = description;

  const needVolunteers = Number(body.needVolunteers);
  if (!Number.isInteger(needVolunteers) || needVolunteers < 1) {
    errors.needVolunteers = "At least 1 volunteer is required";
  } else if (needVolunteers > 10000) {
    errors.needVolunteers = "Volunteer count must be 10000 or fewer";
  }
  values.needVolunteers = needVolunteers;

  return { values, errors, error: Object.values(errors)[0] || null };
}

// Single-event read for the /events/[id] details page.
// Same data contract as GET /api/events: `social-events` database,
// `events` collection, `_id` serialized to a string for the client.
export async function GET(request, { params }) {
  try {
    const { id } = await params;

    // Malformed id -> 404 without touching the database.
    if (!ObjectId.isValid(id)) {
      return json({ message: "Event not found" }, 404);
    }

    const db = getDb("social-events");
    const event = await db
      .collection("events")
      .findOne({ _id: new ObjectId(id) });

    if (!event) {
      return json({ message: "Event not found" }, 404);
    }

    return json(serializeEvent(event));
  } catch (error) {
    // Log server-side; never leak connection details to the client.
    console.error("[/api/events/[id]] failed:", error.message);
    return json(
      { message: "Could not load this event. Please try again later." },
      503
    );
  }
}

// Edit an event the signed-in user has joined. Authorization is re-checked
// against `event_registrations`; the client is never trusted.
export async function PUT(request, { params }) {
  try {
    const { id } = await params;

    if (!ObjectId.isValid(id)) {
      return json({ message: "Event not found" }, 404);
    }

    const session = await currentSession(request);
    if (!session?.user) {
      return json({ message: "Sign in to edit this event" }, 401);
    }

    const db = getDb("social-events");
    const eventObjectId = new ObjectId(id);

    const registration = await db.collection("event_registrations").findOne({
      eventId: eventObjectId,
      userId: session.user.id,
    });
    if (!registration) {
      return json({ message: "You can only edit events you have joined" }, 403);
    }

    const body = await request.json().catch(() => ({}));
    const { values, errors, error } = validateEventInput(body);
    if (error) {
      return json({ message: error, errors }, 400);
    }

    const result = await db.collection("events").updateOne(
      { _id: eventObjectId },
      { $set: { ...values, updatedAt: new Date().toISOString() } }
    );

    if (result.matchedCount === 0) {
      return json({ message: "Event not found" }, 404);
    }

    const updated = await db
      .collection("events")
      .findOne({ _id: eventObjectId });

    if (!updated) {
      return json({ message: "Event not found" }, 404);
    }

    return json(serializeEvent(updated));
  } catch (error) {
    if (String(error?.message).includes("bail out of prerendering")) {
      throw error;
    }
    // Log server-side; never leak connection details to the client.
    console.error("[/api/events/[id] PUT] failed:", error.message);
    return json(
      { message: "Could not update this event. Please try again later." },
      503
    );
  }
}
