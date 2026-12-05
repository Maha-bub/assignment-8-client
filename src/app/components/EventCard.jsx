
import Image from "next/image";
import Link from "next/link";
import {
    ArrowRight,
    CalendarDays,
    Clock,
    MapPin,
    Users,
} from "lucide-react";

function parseDate(value) {
    if (!value) return null;

    const dateOnly = /^\d{4}-\d{2}-\d{2}$/.test(value);
    const parsed = new Date(
        dateOnly ? `${value}T00:00:00` : value
    );

    return Number.isNaN(parsed.getTime()) ? null : parsed;
}

const EventCard = ({ event }) => {
    const date = parseDate(event.date);

    const month = date
        ? date.toLocaleDateString("en", { month: "short" })
        : "";

    const day = date ? String(date.getDate()) : "";

    const fullDate = date
        ? date.toLocaleDateString("en", {
            weekday: "short",
            month: "short",
            day: "numeric",
            year: "numeric",
        })
        : event.date || "Date TBA";

    const hasImage = /^https:\/\//.test(event.image || "");

    const category = event.category || "Community Event";
    const location = event.location || "Location TBA";

    // Adjust according to your actual database field.
    const eventId = event._id || event.id;

    
    const today = new Date().toISOString().slice(0, 10);
    const isPast = Boolean(event.date) && String(event.date).slice(0, 10) < today;

    return (
        <article
            className={`group flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card transition-all duration-300 hover:-translate-y-2 hover:border-emerald-400/30 hover:bg-emerald-400/4.5 hover:shadow-xl hover:shadow-emerald-500/10 ${
                isPast ? "opacity-60" : ""
            }`}
        >

            {/* Event Thumbnail */}
            <div className="relative aspect-16/10 overflow-hidden bg-muted">

                {hasImage ? (
                    <Image
                        src={event.image}
                        alt={event.title || "Event thumbnail"}
                        fill
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                        className="object-cover transition-transform duration-700 group-hover:scale-110"
                    />
                ) : (
                    <div className="flex h-full items-center justify-center bg-linear-to-br from-emerald-500/20 to-teal-500/10">
                        <CalendarDays
                            size={46}
                            className="text-emerald-600 dark:text-emerald-300"
                        />
                    </div>
                )}

                {/* Image Overlay */}
                <div className="absolute inset-0 bg-linear-to-t from-black/60 via-transparent to-black/10" />

                {/* Date Badge */}
                {date && (
                    <div className="absolute left-4 top-4 flex min-w-14 flex-col items-center rounded-xl border border-white/20 bg-black/55 px-3 py-2 text-center backdrop-blur-md">
                        <span className="text-xs font-bold uppercase tracking-wider text-emerald-300">
                            {month}
                        </span>

                        <span className="text-2xl font-bold leading-tight text-white">
                            {day}
                        </span>
                    </div>
                )}

                {/* Category (+ Ended badge for past events) */}
                <div className="absolute right-4 top-4 flex items-center gap-2">
                    {isPast && (
                        <span className="rounded-full border border-rose-300/30 bg-black/60 px-3 py-1.5 text-xs font-semibold text-rose-300 backdrop-blur-md">
                            Ended
                        </span>
                    )}

                    <div className="rounded-full border border-white/20 bg-black/55 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur-md">
                        {category}
                    </div>
                </div>
            </div>

            {/* Event Content */}
            <div className="flex flex-1 flex-col p-5 sm:p-6">

                {/* Title */}
                <h3 className="line-clamp-2 text-lg font-bold leading-snug text-foreground transition-colors group-hover:text-emerald-600 dark:group-hover:text-emerald-300">
                    {event.title || "Untitled Event"}
                </h3>

                {/* Event Information */}
                <div className="mt-4 space-y-3">

                    <div className="flex items-center gap-2.5 text-sm text-muted-foreground">
                        <MapPin
                            size={16}
                            className="shrink-0 text-emerald-600 dark:text-emerald-400"
                        />
                        <span className="line-clamp-1">
                            {location}
                        </span>
                    </div>

                    <div className="flex items-center gap-2.5 text-sm text-muted-foreground">
                        <CalendarDays
                            size={16}
                            className="shrink-0 text-emerald-600 dark:text-emerald-400"
                        />
                        <span>{fullDate}</span>
                    </div>

                    {event.time && (
                        <div className="flex items-center gap-2.5 text-sm text-muted-foreground">
                            <Clock
                                size={16}
                                className="shrink-0 text-emerald-600 dark:text-emerald-400"
                            />
                            <span>{event.time}</span>
                        </div>
                    )}

                    {/* The create form posts `needVolunteers`; accept the old alias too */}
                    {(event.needVolunteers ?? event.volunteersNeeded) && (
                        <div className="flex items-center gap-2.5 text-sm text-muted-foreground">
                            <Users
                                size={16}
                                className="shrink-0 text-emerald-600 dark:text-emerald-400"
                            />
                            <span>
                                {event.needVolunteers ?? event.volunteersNeeded}{" "}
                                Volunteers Needed
                            </span>
                        </div>
                    )}
                </div>

                {/* Description */}
                <p className="mt-4 line-clamp-2 flex-1 text-sm leading-6 text-muted-foreground">
                    {event.description || "Join this initiative and become part of a positive change in your community."}
                </p>

                {/* Footer */}
                <div className="mt-5 border-t border-border pt-4">
                    <Link
                        href={eventId ? `/events/${eventId}` : "/events"}
                        className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500/10 px-4 py-3 text-sm font-semibold text-emerald-600 dark:text-emerald-400 transition-all duration-300 hover:bg-emerald-500 hover:text-white"
                    >
                        View Event
                        <ArrowRight
                            size={17}
                            className="transition-transform group-hover:translate-x-1"
                        />
                    </Link>
                </div>

            </div>
        </article>
    );
};

export default EventCard;
