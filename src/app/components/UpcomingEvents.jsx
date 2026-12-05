"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
    AlertTriangle,
    ArrowRight,
    CalendarDays,
    CalendarX,
    Plus,
    RefreshCw,
} from "lucide-react";
import { upcomingEvents } from "@/lib/event-sort";
import { EXTERNAL_API_URL } from "@/lib/external-api";
import EventCard from "./EventCard";

const SKELETONS = [0, 1, 2, 3, 4, 5];

const UpcomingEvents = () => {
    const [events, setEvents] = useState([]);
    const [status, setStatus] = useState("loading"); // loading | ready | error
    // Bumped by the retry button to re-run the effect.
    const [reloadKey, setReloadKey] = useState(0);

    useEffect(() => {
        let cancelled = false;

        fetch(`${EXTERNAL_API_URL}/event`)
            .then(async (res) => {
                if (!res.ok) throw new Error(`Request failed: ${res.status}`);
                const data = await res.json();
                if (cancelled) return;
                // Express returns insertion order; filter past events and
                // sort soonest-first. Home shows the next 6 ("Recent
                // Upcoming Events").
                setEvents(upcomingEvents(data, { limit: 6 }));
                setStatus("ready");
            })
            .catch(() => {
                if (!cancelled) setStatus("error");
            });

        return () => {
            cancelled = true;
        };
    }, [reloadKey]);

    function handleRetry() {
        setStatus("loading");
        setReloadKey((key) => key + 1);
    }

    return (
        <section className="relative overflow-hidden bg-background px-5 py-20 sm:px-8 lg:px-10 lg:py-28">
            {/* Background Decorations */}
            <div className="pointer-events-none absolute -left-40 top-20 h-80 w-80 rounded-full bg-emerald-500/10 blur-[120px]" />
            <div className="pointer-events-none absolute -right-40 bottom-10 h-80 w-80 rounded-full bg-teal-500/10 blur-[120px]" />

            <div className="relative mx-auto max-w-7xl">
                {/* Section Heading */}
                <div className="mb-14 grid grid-cols-1 items-center gap-8 md:grid-cols-[1fr_auto]">
                    {/* Left Column */}
                    <div className="max-w-2xl text-center md:text-left">
                        <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-emerald-400/20 bg-emerald-400/5 px-4 py-2 text-sm font-medium text-emerald-700 dark:text-emerald-300">
                            <CalendarDays size={16} />
                            Coming Up Next
                        </div>

                        <h2 className="text-3xl font-bold leading-tight text-foreground sm:text-4xl lg:text-5xl">
                            Recent Upcoming
                            <span className="mt-2 block bg-linear-to-r from-emerald-500 to-teal-600 dark:from-emerald-300 dark:to-teal-400 bg-clip-text text-transparent">
                                Events
                            </span>
                        </h2>

                        <p className="mt-5 text-sm leading-7 text-muted-foreground sm:text-base">
                            The next events on our calendar — grab your spot before
                            they fill up and be part of something meaningful.
                        </p>
                    </div>

                    {/* Right Column */}
                    <div className="flex justify-center md:justify-end">
                        <Link
                            href="/create"
                            className="inline-flex items-center gap-2 rounded-xl bg-emerald-400 px-6 py-3.5 font-semibold text-[#071a16] shadow-lg shadow-emerald-500/10 transition-all duration-300 hover:-translate-y-1 hover:bg-emerald-300"
                        >
                            <Plus size={20} />
                            Create New Event
                        </Link>
                    </div>
                </div>

                {/* Error state */}
                {status === "error" && (
                    <div className="mx-auto flex max-w-xl flex-col items-center gap-4 rounded-2xl border border-rose-400/25 bg-rose-500/5 px-6 py-10 text-center">
                        <AlertTriangle size={34} className="text-rose-400" />
                        <div>
                            <p className="font-semibold text-foreground">
                                Could not load events
                            </p>
                            <p className="mt-1 text-sm text-muted-foreground">
                                Something went wrong while fetching the latest
                                events. Please try again.
                            </p>
                        </div>
                        <button
                            type="button"
                            onClick={handleRetry}
                            className="inline-flex items-center gap-2 rounded-full bg-linear-to-r from-emerald-500 to-teal-600 px-6 py-2.5 text-sm font-semibold text-white shadow-lg shadow-emerald-500/20 transition-all hover:scale-105"
                        >
                            <RefreshCw size={15} />
                            Retry
                        </button>
                    </div>
                )}

                {/* Empty state */}
                {status === "ready" && events.length === 0 && (
                    <div className="mx-auto flex max-w-xl flex-col items-center gap-4 rounded-2xl border border-border bg-card px-6 py-12 text-center">
                        <CalendarX size={34} className="text-emerald-600 dark:text-emerald-400" />
                        <div>
                            <p className="font-semibold text-foreground">
                                No upcoming events yet
                            </p>
                            <p className="mt-1 text-sm text-muted-foreground">
                                New events are added regularly — check back
                                soon.
                            </p>
                        </div>
                    </div>
                )}

                {/* Events / loading skeletons — 1 col mobile, 2 col sm, 3 col lg */}
                {(status === "loading" || events.length > 0) && (
                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                        {status === "loading"
                            ? SKELETONS.map((index) => (
                                <div
                                    key={index}
                                    className="animate-pulse overflow-hidden rounded-2xl border border-border bg-card"
                                >
                                    <div className="aspect-16/10 bg-muted" />
                                    <div className="space-y-3 p-6">
                                        <div className="h-5 w-3/4 rounded bg-muted" />
                                        <div className="h-3 w-1/2 rounded bg-muted" />
                                        <div className="h-3 w-full rounded bg-muted" />
                                        <div className="h-3 w-5/6 rounded bg-muted" />
                                    </div>
                                </div>
                            ))
                            : events.map((event) => (
                                <EventCard key={event._id} event={event} />
                            ))}
                    </div>
                )}

                {/* Bottom CTA */}
                {status === "ready" && events.length > 0 && (
                    <div className="mt-12 text-center">
                        <Link
                            href="/events"
                            className="inline-flex items-center gap-2 rounded-full bg-linear-to-r from-emerald-500 to-teal-600 px-7 py-3 text-sm font-semibold text-white shadow-lg shadow-emerald-500/20 transition-all duration-300 hover:scale-105 hover:shadow-emerald-500/30"
                        >
                            Explore All Events
                            <ArrowRight size={18} />
                        </Link>
                    </div>
                )}
            </div>
        </section>
    );
};

export default UpcomingEvents;
