import Image from "next/image";
import Link from "next/link";
import { ArrowRight, CalendarDays, Clock, MapPin } from "lucide-react";

// "YYYY-MM-DD" -> local Date; tolerates full ISO strings too.
function parseDate(value) {
    if (!value) return null;
    const dateOnly = /^\d{4}-\d{2}-\d{2}$/.test(value);
    const parsed = new Date(dateOnly ? `${value}T00:00:00` : value);
    return Number.isNaN(parsed.getTime()) ? null : parsed;
}

const EventCard = ({ event }) => {
    const date = parseDate(event.date);
    const month = date ? date.toLocaleDateString("en", { month: "short" }) : "";
    const day = date ? String(date.getDate()) : "";
    const fullDate = date
        ? date.toLocaleDateString("en", {
              weekday: "short",
              month: "short",
              day: "numeric",
              year: "numeric",
          })
        : event.date;
    // next/image only accepts protocols listed in remotePatterns (https).
    const hasImage = /^https:\/\//.test(event.image || "");
    const category = event.category || "Event";
    const location = event.location || "Location TBA";

    return (
        <article className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-white/10 bg-white/[0.035] transition-all duration-300 hover:-translate-y-2 hover:border-emerald-400/30 hover:shadow-xl hover:shadow-emerald-950/30">
            {/* Image / fallback */}
            <div className="relative aspect-[16/10] overflow-hidden">
                {hasImage ? (
                    <Image
                        src={event.image}
                        alt={event.title || "Event image"}
                        fill
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                        className="object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                ) : (
                    <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-emerald-500/20 to-teal-500/10">
                        <CalendarDays size={42} className="text-emerald-300" />
                    </div>
                )}

                {/* Date badge */}
                {date && (
                    <div className="absolute left-4 top-4 rounded-xl border border-white/15 bg-black/55 px-3 py-1.5 text-center backdrop-blur-md">
                        <span className="block text-[11px] font-semibold uppercase tracking-wider text-emerald-300">
                            {month}
                        </span>
                        <span className="block text-lg font-bold leading-tight text-white">
                            {day}
                        </span>
                    </div>
                )}

                {/* Category chip */}
                <div className="absolute right-4 top-4 rounded-full border border-white/15 bg-black/55 px-3 py-1 text-xs font-medium text-gray-200 backdrop-blur-md">
                    {category}
                </div>
            </div>

            {/* Content */}
            <div className="flex flex-1 flex-col p-6">
                <h3 className="text-lg font-semibold leading-snug text-white transition-colors group-hover:text-emerald-300">
                    {event.title || "Untitled event"}
                </h3>

                <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-gray-400">
                    <span className="flex items-center gap-1.5">
                        <MapPin size={13} className="shrink-0 text-emerald-400" />
                        {location}
                    </span>
                    <span className="flex items-center gap-1.5">
                        <CalendarDays size={13} className="shrink-0 text-emerald-400" />
                        {fullDate}
                    </span>
                    {event.time && (
                        <span className="flex items-center gap-1.5">
                            <Clock size={13} className="shrink-0 text-emerald-400" />
                            {event.time}
                        </span>
                    )}
                </div>

                <p className="mt-3 line-clamp-3 flex-1 text-sm leading-6 text-gray-400">
                    {event.description || "No description provided."}
                </p>

                <Link
                    href="/events"
                    className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-emerald-400 transition-all group-hover:gap-3 group-hover:text-emerald-300"
                >
                    View Details
                    <ArrowRight size={16} />
                </Link>
            </div>
        </article>
    );
};

export default EventCard;
