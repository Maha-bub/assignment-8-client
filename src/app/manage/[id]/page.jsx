
"use client";

import Image from "next/image";
import {
  BookOpen,
  CalendarDays,
  Mail,
  Pencil,
  Trash2,
} from "lucide-react";

const UpdateEvent = ({ event }) => {
  const hasImage = /^https:\/\//.test(event.image || "");

  const eventDate = event.date
    ? new Date(
      /^\d{4}-\d{2}-\d{2}$/.test(event.date)
        ? `${event.date}T00:00:00`
        : event.date
    )
    : null;

  const formattedDate =
    eventDate && !Number.isNaN(eventDate.getTime())
      ? eventDate.toLocaleDateString("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
      : "Date TBA";

  const category = event.category || "Community Event";
  const email = event.email || event.userEmail || "Email not available";

  return (
    <section className="min-h-screen bg-slate-50 px-5 py-16 sm:px-8">

      <div className="mx-auto max-w-lg">

        {/* Event Management Card */}
        <article className="overflow-hidden rounded-[22px] border border-gray-200 bg-white shadow-md shadow-gray-900/5 transition-shadow duration-300 hover:shadow-xl">

          {/* Event Image */}
          <div className="relative aspect-[2.42/1] overflow-hidden bg-emerald-50">

            {hasImage ? (
              <Image
                src={event.image}
                alt={event.title || "Event image"}
                fill
                sizes="(max-width: 600px) 100vw, 484px"
                className="object-cover"
                priority
              />
            ) : (
              <div className="flex h-full items-center justify-center bg-linear-to-br from-emerald-100 to-teal-200">
                <CalendarDays
                  size={48}
                  className="text-emerald-600"
                />
              </div>
            )}

            {/* Image Overlay */}
            <div className="absolute inset-0 bg-linear-to-t from-black/20 to-transparent" />

            {/* Category Badge */}
            <div className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full border border-white/70 bg-white/90 px-3 py-1.5 text-sm font-medium text-indigo-700 shadow-sm backdrop-blur-md">

              <BookOpen size={15} />

              <span>{category}</span>
            </div>
          </div>

          {/* Event Information */}
          <div className="p-5 sm:p-6">

            {/* Event Title */}
            <h1 className="text-xl font-bold tracking-tight text-gray-900 sm:text-2xl">
              {event.title || "Untitled Event"}
            </h1>

            {/* Organizer Email */}
            <div className="mt-4 flex items-center gap-2 text-sm text-gray-500">

              <Mail
                size={18}
                className="shrink-0 text-gray-500"
              />

              <span className="truncate">
                {email}
              </span>
            </div>

            {/* Event Date */}
            <div className="mt-2 flex items-center gap-2 text-sm text-gray-500">

              <CalendarDays
                size={18}
                className="shrink-0 text-gray-500"
              />

              <span>{formattedDate}</span>
            </div>

            {/* Divider */}
            <div className="my-5 border-t border-gray-100" />

            {/* Action Buttons */}
            <div className="grid grid-cols-2 gap-3">

              {/* Update Button */}
              <button
                type="button"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-50 px-4 py-3 text-sm font-semibold text-indigo-600 transition-all duration-300 hover:bg-indigo-100"
              >
                <Pencil size={19} />
                Update
              </button>

              {/* Delete Button */}
              <button
                type="button"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-600 transition-all duration-300 hover:bg-rose-100"
              >
                <Trash2 size={19} />
                Delete
              </button>

            </div>
          </div>
        </article>

      </div>
    </section>
  );
};

export default UpdateEvent;
