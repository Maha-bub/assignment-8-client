"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Pencil, Trash2, X } from "lucide-react";
import Link from "next/link";
import EventDetails from "./EventDetails";

const API = "http://localhost:5000";

const UpdateEvent = ({ event, userEmail }) => {
    const router = useRouter();
    const [editing, setEditing] = useState(false);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [form, setForm] = useState({
        title: event.title || "",
        location: event.location || "",
        date: event.date ? String(event.date).slice(0, 10) : "",
        description: event.description || "",
    });

    const isCreator = event.createdBy === userEmail;

    const handleChange = (e) =>
        setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));

    async function handleSave(e) {
        e.preventDefault();
        setSaving(true);
        setError("");
        try {
            const res = await fetch(`${API}/event/${event._id}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ ...form, email: userEmail }),
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.message || "Update failed");

            setEditing(false);
            router.refresh(); // server component data reload
        } catch (err) {
            setError(err.message);
        } finally {
            setSaving(false);
        }
    }

    async function handleDelete() {
        if (!confirm("Ei event ta delete korte chan?")) return;
        try {
            const res = await fetch(`${API}/event/${event._id}?email=${userEmail}`, {
                method: "DELETE",
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.message || "Delete failed");

            router.push("/manage");
            router.refresh();
        } catch (err) {
            setError(err.message);
        }
    }

    async function handleLeave() {
        try {
            const res = await fetch(`${API}/event/${event._id}/join`, {
                method: "DELETE",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email: userEmail }),
            });
            if (!res.ok) throw new Error("Leave failed");

            router.push("/manage");
            router.refresh();
        } catch (err) {
            setError(err.message);
        }
    }

    const inputClass =
        "w-full rounded-lg border border-white/10 bg-white/5 px-4 py-2.5 text-sm text-white outline-none focus:border-emerald-400";

    return (
        <section className="min-h-screen bg-[#071a16] px-5 py-16 sm:px-8 lg:px-10">
            <div className="mx-auto max-w-5xl">
                <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
                    <Link
                        href="/manage"
                        className="inline-flex items-center gap-2 text-sm font-medium text-gray-400 transition hover:text-emerald-400"
                    >
                        <ArrowLeft size={18} />
                        Back to Manage
                    </Link>

                    <div className="flex items-center gap-3">
                        {isCreator ? (
                            <>
                                <button
                                    type="button"
                                    onClick={() => setEditing((v) => !v)}
                                    className="inline-flex items-center gap-2 rounded-lg bg-emerald-500 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-600"
                                >
                                    {editing ? <X size={16} /> : <Pencil size={16} />}
                                    {editing ? "Cancel" : "Edit Event"}
                                </button>

                                <button
                                    type="button"
                                    onClick={handleDelete}
                                    className="inline-flex items-center gap-2 rounded-lg border border-rose-400/30 bg-rose-500/10 px-5 py-2.5 text-sm font-semibold text-rose-400 transition hover:bg-rose-500 hover:text-white"
                                >
                                    <Trash2 size={16} />
                                    Delete Event
                                </button>
                            </>
                        ) : (
                            <button
                                type="button"
                                onClick={handleLeave}
                                className="inline-flex items-center gap-2 rounded-lg border border-rose-400/30 bg-rose-500/10 px-5 py-2.5 text-sm font-semibold text-rose-400 transition hover:bg-rose-500 hover:text-white"
                            >
                                Leave Event
                            </button>
                        )}
                    </div>
                </div>

                {error && (
                    <p className="mb-4 rounded-lg border border-rose-400/25 bg-rose-500/5 px-4 py-3 text-sm text-rose-300">
                        {error}
                    </p>
                )}

                {editing ? (
                    <form
                        onSubmit={handleSave}
                        className="space-y-4 rounded-2xl border border-white/10 bg-white/[0.035] p-6"
                    >
                        <input name="title" value={form.title} onChange={handleChange} placeholder="Title" className={inputClass} required />
                        <input name="location" value={form.location} onChange={handleChange} placeholder="Location" className={inputClass} />
                        <input type="date" name="date" value={form.date} onChange={handleChange} className={inputClass} />
                        <textarea name="description" value={form.description} onChange={handleChange} rows={5} placeholder="Description" className={inputClass} />

                        <button
                            type="submit"
                            disabled={saving}
                            className="rounded-lg bg-emerald-500 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-600 disabled:opacity-60"
                        >
                            {saving ? "Saving..." : "Save Changes"}
                        </button>
                    </form>
                ) : (
                    <EventDetails event={event} />
                )}
            </div>
        </section>
    );
};

export default UpdateEvent;