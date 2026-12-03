import { notFound } from "next/navigation";
import { ObjectId } from "mongodb";
import EventDetails from "@/app/components/EventDetails";
import { getDb } from "@/lib/db";


export const instant = false;

const DEFAULT_TITLE = "Event Details";

async function findEventById(id) {
  if (!ObjectId.isValid(id)) return null;
  const db = getDb("social-events");
  return db.collection("events").findOne({ _id: new ObjectId(id) });
}

export async function generateMetadata({ params }) {
  const { id } = await params;

  try {
    const event = await findEventById(id);
    if (!event) return { title: DEFAULT_TITLE };

    return {
      title: event.title || DEFAULT_TITLE,
      description: (event.description || "").slice(0, 160) || undefined,
    };
  } catch {
    return { title: DEFAULT_TITLE };
  }
}

export default async function EventDetailsPage({ params }) {
  const { id } = await params;

 
  if (!ObjectId.isValid(id)) notFound();

  return <EventDetails id={id} />;
}
