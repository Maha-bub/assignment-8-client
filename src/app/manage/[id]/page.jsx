import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { ObjectId } from "mongodb";

import UpdateEvent from "@/app/components/UpdateEvent";
import { auth } from "@/lib/auth";
import { getDb } from "@/lib/db";

// This page reads the session/headers at request time, so let it block for a
// full server render instead of requiring a prerenderable static shell.
export const instant = false;

export const metadata = {
  title: "Manage Event",
  description: "Edit an event you have joined",
};

function toDateOnly(value) {
  if (!value) return "";
  if (value instanceof Date) return value.toISOString().slice(0, 10);
  return String(value).slice(0, 10);
}

async function loadManagedEvent(id) {
  try {
    const session = await auth.api
      .getSession({ headers: await headers() })
      .catch(() => null);

    if (!session?.user) return { session: null, event: null };

    const db = getDb("social-events");
    const eventObjectId = new ObjectId(id);

    // Only joined events are manageable. Re-checked here and again in the
    // PUT handler — the page guard alone is not an authorization boundary.
    const registration = await db.collection("event_registrations").findOne({
      eventId: eventObjectId,
      userId: session.user.id,
    });
    if (!registration) return { session, event: null };

    const event = await db
      .collection("events")
      .findOne({ _id: eventObjectId });

    return { session, event };
  } catch (error) {
    // Next's internal prerender-bailout signal must propagate.
    if (String(error?.message).includes("bail out of prerendering")) {
      throw error;
    }
    console.error("[/manage/[id]] failed:", error.message);
    return { session: null, event: null };
  }
}

export default async function ManageEventPage({ params }) {
  const { id } = await params;

  if (!ObjectId.isValid(id)) notFound();

  const { session, event } = await loadManagedEvent(id);

  if (!session?.user) {
    redirect(`/auth/signin?next=/manage/${id}`);
  }
  if (!event) notFound();

  // Pass only plain, serializable fields to the client editor.
  const editableEvent = {
    _id: event._id.toString(),
    title: event.title || "",
    image: event.image || "",
    category: event.category || "",
    date: toDateOnly(event.date),
    time: event.time || "",
    location: event.location || "",
    description: event.description || "",
    needVolunteers: event.needVolunteers ?? event.volunteersNeeded ?? "",
  };

  return <UpdateEvent event={editableEvent} />;
}
