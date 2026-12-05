"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { authClient } from "@/lib/auth-clients";
import {
    AlertTriangle,
    ArrowLeft,
    CalendarDays,
    CalendarX,
    Check,
    Clock,
    MapPin,
    RefreshCw,
    UserPlus,
    Users,
} from "lucide-react";

function parseDate(value) {
    if (!value) return null;

    const dateOnly = /^\d{4}-\d{2}-\d{2}$/.test(value);
    const parsed = new Date(dateOnly ? `${value}T00:00:00` : value);

    return Number.isNaN(parsed.getTime()) ? null : parsed;
}

function BackLink() {
    return (
        <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground transition-colors hover:text-emerald-600 dark:hover:text-emerald-300"
        >
            <ArrowLeft size={16} />
            Back to home
        </Link>
    );
}

const EventDetails = ({ id }) => {
    const [event, setEvent] = useState(null);
    const [status, setStatus] = useState("loading"); // loading | ready | error | missing
    // Bumped by the retry button to re-run the effect.
    const [reloadKey, setReloadKey] = useState(0);

    useEffect(() => {
        let cancelled = false;

        fetch(`/api/events/${id}`)
            .then(async (res) => {
                if (cancelled) return;
                if (res.status === 404) {
                    setStatus("missing");
                    return;
                }
                if (!res.ok) throw new Error(`Request failed: ${res.status}`);
                const data = await res.json();
                if (cancelled) return;
                setEvent(data);
                setStatus("ready");
            })
            .catch(() => {
                if (!cancelled) setStatus("error");
            });

        return () => {
            cancelled = true;
        };
    }, [id, reloadKey]);

    function handleRetry() {
        setStatus("loading");
        setReloadKey((key) => key + 1);
    }

    const router = useRouter();
    const { data: session, isPending: sessionPending } = authClient.useSession();
    const [joined, setJoined] = useState(false);
    const [joinPending, setJoinPending] = useState(false);

    // Once a session resolves, check whether this user already joined.
    useEffect(() => {
        if (!session) return; // anonymous -> joined stays false

        let cancelled = false;
        fetch(`/api/events/${id}/join`)
            .then((res) => (res.ok ? res.json() : null))
            .then((data) => {
                if (!cancelled && data?.joined) setJoined(true);
            })
            .catch(() => {
                // status check is best-effort; the Join button still works
            });

        return () => {
            cancelled = true;
        };
    }, [id, session]);

    function handleJoin() {
        // Session still loading -> don't decide yet (button is disabled anyway)
        if (sessionPending) return;

        // Logged out -> sign in, then come straight back to this event
        if (!session) {
            router.push(`/auth/signin?next=/events/${id}`);
            return;
        }

        (async () => {
            setJoinPending(true);
            try {
                const res = await fetch(`/api/events/${id}/join`, {
                    method: "POST",
                });
                const data = await res.json().catch(() => ({}));

                if (res.status === 401) {
                    router.push(`/auth/signin?next=/events/${id}`);
                    return;
                }
                if (!res.ok) {
                    throw new Error(
                        data.message || "Could not join this event"
                    );
                }

                setJoined(true);
                toast.success(
                    data.alreadyJoined
                        ? "You already joined this event"
                        : "You joined this event"
                );
            } catch (error) {
                toast.error(error.message || "Something went wrong");
            } finally {
                setJoinPending(false);
            }
        })();
    }

    if (status === "loading") {
        return (
            <section className="bg-background px-5 py-20 sm:px-8 lg:px-10">
                <div className="mx-auto max-w-4xl animate-pulse space-y-6">
                    <div className="h-4 w-32 rounded bg-muted" />
                    <div className="aspect-[16/7] w-full rounded-2xl bg-muted" />
                    <div className="h-8 w-3/4 rounded bg-muted" />
                    <div className="h-4 w-1/2 rounded bg-muted" />
                    <div className="space-y-3">
                        <div className="h-3 w-full rounded bg-muted" />
                        <div className="h-3 w-11/12 rounded bg-muted" />
                        <div className="h-3 w-4/6 rounded bg-muted" />
                    </div>
                </div>
            </section>
        );
    }

    if (status === "error" || status === "missing") {
        const isMissing = status === "missing";
        return (
            <section className="bg-background px-5 py-20 sm:px-8 lg:px-10">
                <div className="mx-auto flex max-w-xl flex-col items-center gap-4 rounded-2xl border border-border bg-card px-6 py-14 text-center">
                    {isMissing ? (
                        <CalendarX size={36} className="text-emerald-600 dark:text-emerald-400" />
                    ) : (
                        <AlertTriangle size={36} className="text-rose-400" />
                    )}
                    <div>
                        <p className="font-semibold text-foreground">
                            {isMissing
                                ? "Event not found"
                                : "Could not load this event"}
                        </p>
                        <p className="mt-1 text-sm text-muted-foreground">
                            {isMissing
                                ? "This event does not exist or has been removed."
                                : "Something went wrong while fetching the event. Please try again."}
                        </p>
                    </div>
                    <div className="flex flex-wrap items-center justify-center gap-3">
                        {!isMissing && (
                            <button
                                type="button"
                                onClick={handleRetry}
                                className="inline-flex items-center gap-2 rounded-full bg-linear-to-r from-emerald-500 to-teal-600 px-6 py-2.5 text-sm font-semibold text-white shadow-lg shadow-emerald-500/20 transition-all hover:scale-105"
                            >
                                <RefreshCw size={15} />
                                Retry
                            </button>
                        )}
                        <Link
                            href="/"
                            className="inline-flex items-center gap-2 rounded-full border border-border px-6 py-2.5 text-sm font-semibold text-muted-foreground transition-all hover:border-emerald-400/40 hover:text-foreground"
                        >
                            <ArrowLeft size={15} />
                            Back to home
                        </Link>
                    </div>
                </div>
            </section>
        );
    }

    const date = parseDate(event.date);
    const fullDate = date
        ? date.toLocaleDateString("en", {
              weekday: "long",
              month: "long",
              day: "numeric",
              year: "numeric",
          })
        : event.date || "Date TBA";
    const month = date ? date.toLocaleDateString("en", { month: "short" }) : "";
    const day = date ? String(date.getDate()) : "";
    const hasImage = /^https:\/\//.test(event.image || "");
    const category = event.category || "Community Event";
    const location = event.location || "Location TBA";
    const volunteers = Number(event.needVolunteers) || 0;

    return (
        <section className="bg-background px-5 py-14 sm:px-8 lg:px-10 lg:py-20">
            <div className="mx-auto max-w-4xl">
                <BackLink />

                {/* Hero image */}
                <div className="relative mt-6 aspect-[16/7] w-full overflow-hidden rounded-2xl border border-border bg-muted">
                    {hasImage ? (
                        <Image
                            src={event.image}
                            alt={event.title || "Event image"}
                            fill
                            sizes="(max-width: 896px) 100vw, 896px"
                            className="object-cover"
                            priority
                        />
                    ) : (
                        <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-emerald-500/20 to-teal-500/10">
                            <CalendarDays size={56} className="text-emerald-600 dark:text-emerald-300" />
                        </div>
                    )}

                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />

                    {/* Date badge */}
                    {date && (
                        <div className="absolute left-5 top-5 flex min-w-16 flex-col items-center rounded-xl border border-white/20 bg-black/60 px-3.5 py-2.5 text-center backdrop-blur-md">
                            <span className="text-xs font-bold uppercase tracking-wider text-emerald-300">
                                {month}
                            </span>
                            <span className="text-2xl font-bold leading-tight text-white">
                                {day}
                            </span>
                        </div>
                    )}

                    {/* Category */}
                    <div className="absolute right-5 top-5 rounded-full border border-white/20 bg-black/60 px-3.5 py-1.5 text-xs font-semibold text-white backdrop-blur-md">
                        {category}
                    </div>
                </div>

                {/* Title */}
                <h1 className="mt-7 text-3xl font-bold leading-tight text-foreground sm:text-4xl">
                    {event.title || "Untitled Event"}
                </h1>

                {/* Meta grid */}
                <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <div className="flex items-start gap-3 rounded-xl border border-border bg-card p-4">
                        <CalendarDays size={18} className="mt-0.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                        <div>
                            <p className="text-xs uppercase tracking-wider text-muted-foreground">
                                Date
                            </p>
                            <p className="mt-0.5 text-sm font-medium text-foreground/80">
                                {fullDate}
                            </p>
                        </div>
                    </div>

                    <div className="flex items-start gap-3 rounded-xl border border-border bg-card p-4">
                        <Clock size={18} className="mt-0.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                        <div>
                            <p className="text-xs uppercase tracking-wider text-muted-foreground">
                                Time
                            </p>
                            <p className="mt-0.5 text-sm font-medium text-foreground/80">
                                {event.time || "TBA"}
                            </p>
                        </div>
                    </div>

                    <div className="flex items-start gap-3 rounded-xl border border-border bg-card p-4">
                        <MapPin size={18} className="mt-0.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                        <div>
                            <p className="text-xs uppercase tracking-wider text-muted-foreground">
                                Location
                            </p>
                            <p className="mt-0.5 text-sm font-medium text-foreground/80">
                                {location}
                            </p>
                        </div>
                    </div>

                    <div className="flex items-start gap-3 rounded-xl border border-border bg-card p-4">
                        <Users size={18} className="mt-0.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                        <div>
                            <p className="text-xs uppercase tracking-wider text-muted-foreground">
                                Volunteers
                            </p>
                            <p className="mt-0.5 text-sm font-medium text-foreground/80">
                                {volunteers > 0
                                    ? `${volunteers} needed`
                                    : "Not specified"}
                            </p>
                        </div>
                    </div>
                </div>

                {/* Description */}
                <div className="mt-8 rounded-2xl border border-border bg-card p-6 sm:p-8">
                    <h2 className="text-lg font-semibold text-foreground">
                        About this event
                    </h2>
                    <p className="mt-4 whitespace-pre-line text-sm leading-7 text-muted-foreground sm:text-base">
                        {event.description ||
                            "No description has been provided for this event yet."}
                    </p>
                </div>

                {/* Join event */}
                <div className="mt-6 flex flex-col gap-5 rounded-2xl border border-emerald-400/20 bg-emerald-500/[0.06] p-6 sm:flex-row sm:items-center sm:justify-between sm:p-7">
                    <div>
                        <h2 className="text-lg font-semibold text-foreground">
                            Want to be part of this event?
                        </h2>
                        <p className="mt-1 text-sm text-muted-foreground">
                            {joined
                                ? "Thanks for signing up — you are on the list."
                                : "Reserve your spot by joining this event."}
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={handleJoin}
                        disabled={sessionPending || joinPending || joined}
                        className={
                            joined
                                ? "inline-flex shrink-0 items-center gap-2 rounded-full border border-emerald-400/40 bg-emerald-500/15 px-7 py-3 text-sm font-semibold text-emerald-700 dark:text-emerald-300 disabled:cursor-default"
                                : "inline-flex shrink-0 items-center gap-2 rounded-full bg-linear-to-r from-emerald-500 to-teal-600 px-7 py-3 text-sm font-semibold text-white shadow-lg shadow-emerald-500/20 transition-all hover:scale-105 disabled:scale-100 disabled:cursor-not-allowed disabled:opacity-60"
                        }
                    >
                        {joined ? (
                            <>
                                <Check size={16} />
                                Joined
                            </>
                        ) : joinPending || sessionPending ? (
                            "Joining…"
                        ) : (
                            <>
                                <UserPlus size={16} />
                                Join Event
                            </>
                        )}
                    </button>
                </div>
            </div>
        </section>
    );
};

export default EventDetails;
