"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import toast from "react-hot-toast";
import {
  BookOpen,
  CalendarDays,
  Loader2,
  MapPin,
  Pencil,
  UserMinus,
} from "lucide-react";
import confirmAction from "@/lib/confirm-toast";

function formatDate(value) {
  if (!value) return "Date TBA";

  const raw = String(value);
  const date = new Date(
    /^\d{4}-\d{2}-\d{2}$/.test(raw) ? `${raw}T00:00:00` : value
  );

  if (Number.isNaN(date.getTime())) return "Date TBA";

  return date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export default function ManageEventCard({ event, onLeft }) {
  const [leaving, setLeaving] = useState(false);

  const hasImage = /^https:\/\//.test(event.image || "");
  const category = event.category || "Community Event";
  const location = event.location || "Location TBA";

  async function handleLeave() {
    const confirmed = await confirmAction({
      title: "Leave this event?",
      description:
        "It will be removed from your manage list but stays available for everyone else.",
      confirmLabel: "Leave event",
    });
    if (!confirmed) return;

    setLeaving(true);
    try {
      const res = await fetch(`/api/events/${event._id}/join`, {
        method: "DELETE",
      });
      const data = await res.json().catch(() => ({}));

      if (res.status === 401) {
        toast.error("Your session ended. Please sign in again.");
        return;
      }
      if (!res.ok) {
        throw new Error(data.message || "Could not leave this event");
      }

      toast.success("You left this event");
      onLeft?.(event._id);
    } catch (error) {
      toast.error(error.message || "Something went wrong");
    } finally {
      setLeaving(false);
    }
  }

  return (
    <article className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
      {/* Event image */}
      <div className="relative aspect-16/10 overflow-hidden bg-muted">
        {hasImage ? (
          <Image
            src={event.image}
            alt={event.title || "Event image"}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className="object-cover"
          />
        ) : (
          <div className="flex h-full items-center justify-center bg-linear-to-br from-emerald-500/20 to-teal-500/10">
            <CalendarDays size={46} className="text-emerald-600 dark:text-emerald-300" />
          </div>
        )}

        <div className="absolute inset-0 bg-linear-to-t from-black/50 via-transparent to-transparent" />

        <div className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full border border-white/70 bg-white/90 px-3 py-1.5 text-sm font-medium text-indigo-700 shadow-sm backdrop-blur-md">
          <BookOpen size={15} />
          <span>{category}</span>
        </div>
      </div>

      {/* Event information */}
      <div className="p-5 sm:p-6">
        <h3 className="text-xl font-bold tracking-tight text-foreground">
          {event.title || "Untitled Event"}
        </h3>

        <div className="mt-4 flex items-center gap-2 text-sm text-muted-foreground">
          <MapPin size={17} className="shrink-0 text-emerald-600 dark:text-emerald-400" />
          <span className="truncate">{location}</span>
        </div>

        <div className="mt-2 flex items-center gap-2 text-sm text-muted-foreground">
          <CalendarDays size={17} className="shrink-0 text-emerald-600 dark:text-emerald-400" />
          <span>{formatDate(event.date)}</span>
        </div>

        <div className="my-5 border-t border-border" />

        <div className="grid grid-cols-2 gap-3">
          <Link
            href={`/manage/${event._id}`}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-500/10 px-4 py-3 text-sm font-semibold text-indigo-600 dark:text-indigo-300 transition hover:bg-indigo-500 hover:text-white"
          >
            <Pencil size={18} />
            Edit
          </Link>

          <button
            type="button"
            onClick={handleLeave}
            disabled={leaving}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-rose-500/10 px-4 py-3 text-sm font-semibold text-rose-600 dark:text-rose-300 transition hover:bg-rose-500 hover:text-white disabled:cursor-not-allowed disabled:opacity-60"
          >
            {leaving ? (
              <Loader2 size={18} className="animate-spin" />
            ) : (
              <UserMinus size={18} />
            )}
            {leaving ? "Leaving..." : "Leave"}
          </button>
        </div>
      </div>
    </article>
  );
}
