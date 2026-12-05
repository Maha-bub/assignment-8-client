"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
    AlertTriangle,
    CalendarDays,
    CalendarX,
    RefreshCw,
} from "lucide-react";

import ManageEventCard from "../components/ManageEventCard";

const SKELETONS = [0, 1, 2, 3, 4, 5];

const ManageEvents = () => {
    const [events, setEvents] = useState([]);
    const [status, setStatus] = useState("loading"); // loading | ready | error | unauthorized
    // Bumped by the retry button to re-run the effect.
    const [reloadKey, setReloadKey] = useState(0);

    useEffect(() => {
        let cancelled = false;

        fetch("/api/my-events")
            .then(async (res) => {
                if (cancelled) return;
                if (res.status === 401) {
                    setEvents([]);
                    setStatus("unauthorized");
                    return;
                }
                if (!res.ok) throw new Error(`Request failed: ${res.status}`);
                const data = await res.json();
                if (cancelled) return;
                setEvents(Array.isArray(data) ? data : []);
                setStatus("ready");
            })
            .catch(() => {
                if (!cancelled) {
                    setEvents([]);
                    setStatus("error");
                }
            });

        return () => {
            cancelled = true;
        };
    }, [reloadKey]);

    function handleRetry() {
        setStatus("loading");
        setReloadKey((key) => key + 1);
    }

    function handleLeft(id) {
        setEvents((prev) => prev.filter((event) => event._id !== id));
    }

    return (
        <section className="relative overflow-hidden bg-background px-5 py-20 sm:px-8 lg:px-10 lg:py-28">

            {/* Background Decorations */}
            <div className="pointer-events-none absolute -left-40 top-20 h-80 w-80 rounded-full bg-emerald-500/10 blur-[120px]" />
            <div className="pointer-events-none absolute -right-40 bottom-10 h-80 w-80 rounded-full bg-teal-500/10 blur-[120px]" />

            <div className="relative mx-auto max-w-7xl">

                {/* Section Heading */}
                <div className="mx-auto mb-14 max-w-2xl text-center">

                    <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-emerald-400/20 bg-emerald-400/5 px-4 py-2 text-sm font-medium text-emerald-700 dark:text-emerald-300">
                        <CalendarDays size={16} />
                        Event Management
                    </div>

                    <h2 className="text-3xl font-bold leading-tight text-foreground sm:text-4xl lg:text-5xl">
                        Manage Your
                        <span className="mt-2 block bg-linear-to-r from-emerald-500 to-teal-600 dark:from-emerald-300 dark:to-teal-400 bg-clip-text text-transparent">
                            Events
                        </span>
                    </h2>

                    <p className="mt-5 text-sm leading-7 text-muted-foreground sm:text-base">
                        Events you have joined. Edit the details or leave an
                        event — it will stay available for everyone else.
                    </p>
                </div>

                {/* Session expired / signed out */}
                {status === "unauthorized" && (
                    <div className="mx-auto flex max-w-xl flex-col items-center gap-4 rounded-2xl border border-border bg-card px-6 py-12 text-center">

                        <CalendarX size={34} className="text-emerald-600 dark:text-emerald-400" />

                        <div>
                            <p className="font-semibold text-foreground">
                                Sign in to manage your events
                            </p>

                            <p className="mt-1 text-sm text-muted-foreground">
                                Your session ended. Sign in again to manage the
                                events you joined.
                            </p>
                        </div>

                        <Link
                            href="/auth/signin?next=/manage"
                            className="inline-flex items-center gap-2 rounded-full bg-linear-to-r from-emerald-500 to-teal-600 px-6 py-2.5 text-sm font-semibold text-white shadow-lg shadow-emerald-500/20 transition-all hover:scale-105"
                        >
                            Sign in
                        </Link>
                    </div>
                )}

                {/* Error State */}
                {status === "error" && (
                    <div className="mx-auto flex max-w-xl flex-col items-center gap-4 rounded-2xl border border-rose-400/25 bg-rose-500/5 px-6 py-10 text-center">

                        <AlertTriangle size={34} className="text-rose-400" />

                        <div>
                            <p className="font-semibold text-foreground">
                                Could not load your events
                            </p>

                            <p className="mt-1 text-sm text-muted-foreground">
                                Something went wrong while fetching the events
                                you joined. Please try again.
                            </p>
                        </div>

                        <button
                            type="button"
                            onClick={handleRetry}
                            className="inline-flex items-center gap-2 rounded-full bg-linear-to-r from-emerald-500 to-teal-600 px-6 py-2.5 text-sm font-semibold text-white transition-all hover:scale-105"
                        >
                            <RefreshCw size={15} />
                            Retry
                        </button>
                    </div>
                )}

                {/* Empty State */}
                {status === "ready" && events.length === 0 && (
                    <div className="mx-auto flex max-w-xl flex-col items-center gap-4 rounded-2xl border border-border bg-card px-6 py-12 text-center">

                        <CalendarX size={34} className="text-emerald-600 dark:text-emerald-400" />

                        <div>
                            <p className="font-semibold text-foreground">
                                No joined events yet
                            </p>

                            <p className="mt-1 text-sm text-muted-foreground">
                                Join an event first, then it will show up here
                                for editing.
                            </p>
                        </div>

                        <Link
                            href="/events"
                            className="inline-flex items-center gap-2 rounded-full bg-linear-to-r from-emerald-500 to-teal-600 px-6 py-2.5 text-sm font-semibold text-white shadow-lg shadow-emerald-500/20 transition-all hover:scale-105"
                        >
                            Explore Events
                        </Link>
                    </div>
                )}

                {/* Events / Loading */}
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
                                <ManageEventCard
                                    key={event._id}
                                    event={event}
                                    onLeft={handleLeft}
                                />
                            ))}
                    </div>
                )}
            </div>
        </section>
    );
};

export default ManageEvents;
