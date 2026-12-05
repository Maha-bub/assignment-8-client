"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import {
  ArrowLeft,
  CalendarDays,
  Clock,
  FileText,
  Image as ImageIcon,
  Loader2,
  MapPin,
  Pencil,
  Save,
  Tag,
  UserMinus,
  Users,
  X,
} from "lucide-react";

import { EVENT_CATEGORIES } from "@/lib/event-categories";
import confirmAction from "@/lib/confirm-toast";
import EventDetails from "./EventDetails";

function initialForm(event) {
  return {
    title: event.title || "",
    image: event.image || "",
    category: event.category || "",
    date: event.date || "",
    time: event.time || "",
    location: event.location || "",
    description: event.description || "",
    needVolunteers:
      event.needVolunteers === "" || event.needVolunteers == null
        ? ""
        : String(event.needVolunteers),
  };
}

function validateForm(data) {
  const errors = {};

  const title = data.title.trim();
  if (!title) errors.title = "Event title is required";
  else if (title.length < 5) errors.title = "Title must be at least 5 characters";

  const image = data.image.trim();
  if (!image) {
    errors.image = "Image link is required";
  } else {
    try {
      const url = new URL(image);
      if (!["http:", "https:"].includes(url.protocol)) {
        errors.image = "Enter a valid image URL";
      }
    } catch {
      errors.image = "Enter a valid image URL";
    }
  }

  if (!data.category) errors.category = "Please select a category";

  if (!data.date) {
    errors.date = "Event date is required";
  } else if (!/^\d{4}-\d{2}-\d{2}$/.test(data.date)) {
    errors.date = "Enter a valid date";
  }

  if (!data.location.trim()) errors.location = "Event location is required";

  if (!data.description.trim()) {
    errors.description = "Description is required";
  } else if (data.description.trim().length < 20) {
    errors.description = "Description must be at least 20 characters";
  }

  const needVolunteers = Number(data.needVolunteers);
  if (!data.needVolunteers || !Number.isInteger(needVolunteers) || needVolunteers < 1) {
    errors.needVolunteers = "At least 1 volunteer is required";
  }

  return errors;
}

export default function UpdateEvent({ event }) {
  const router = useRouter();

  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [error, setError] = useState("");
  const [errors, setErrors] = useState({});
  const [form, setForm] = useState(() => initialForm(event));

  const inputClass = (field) =>
    `w-full rounded-xl border bg-muted px-4 py-3 text-sm text-foreground outline-none transition placeholder:text-muted-foreground focus:border-emerald-500 ${
      errors[field] ? "border-red-500" : "border-border"
    }`;

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  }

  function cancelEdit() {
    setEditing(false);
    setError("");
    setErrors({});
    setForm(initialForm(event));
  }

  async function handleSave(e) {
    e.preventDefault();

    const validationErrors = validateForm(form);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) {
      toast.error(Object.values(validationErrors)[0]);
      return;
    }

    setSaving(true);
    setError("");

    try {
      const res = await fetch(`/api/events/${event._id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          title: form.title.trim(),
          image: form.image.trim(),
          location: form.location.trim(),
          description: form.description.trim(),
          needVolunteers: Number(form.needVolunteers),
        }),
      });
      const data = await res.json().catch(() => ({}));

      if (res.status === 401) {
        toast.error("Your session ended. Please sign in again.");
        return;
      }
      if (!res.ok) {
        throw new Error(data.message || "Could not update this event");
      }

      setForm(initialForm(data));
      setEditing(false);
      setErrors({});
      toast.success("Event updated");
      router.refresh();
    } catch (err) {
      setError(err.message || "Something went wrong");
      toast.error(err.message || "Something went wrong");
    } finally {
      setSaving(false);
    }
  }

  async function handleLeave() {
    const confirmed = await confirmAction({
      title: "Leave this event?",
      description:
        "It will be removed from your manage list but stays available for everyone else.",
      confirmLabel: "Leave event",
    });
    if (!confirmed) return;

    setLeaving(true);
    setError("");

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
      router.push("/manage");
      router.refresh();
    } catch (err) {
      setError(err.message || "Something went wrong");
      toast.error(err.message || "Something went wrong");
    } finally {
      setLeaving(false);
    }
  }

  return (
    <section className="min-h-screen bg-background px-5 py-16 sm:px-8 lg:px-10">
      <div className="mx-auto max-w-5xl">
        {/* Header actions */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <Link
            href="/manage"
            className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground transition hover:text-emerald-600 dark:text-emerald-400"
          >
            <ArrowLeft size={18} />
            Back to Manage
          </Link>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              href={`/events/${event._id}`}
              className="inline-flex items-center gap-2 rounded-lg border border-border px-4 py-2.5 text-sm font-semibold text-muted-foreground transition hover:border-emerald-400/40 hover:text-foreground"
            >
              View Event
            </Link>

            {editing ? (
              <button
                type="button"
                onClick={cancelEdit}
                className="inline-flex items-center gap-2 rounded-lg border border-border px-5 py-2.5 text-sm font-semibold text-muted-foreground transition hover:border-foreground/30 hover:text-foreground"
              >
                <X size={16} />
                Cancel
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setEditing(true)}
                className="inline-flex items-center gap-2 rounded-lg bg-emerald-500 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-600"
              >
                <Pencil size={16} />
                Edit Event
              </button>
            )}

            <button
              type="button"
              onClick={handleLeave}
              disabled={leaving}
              className="inline-flex items-center gap-2 rounded-lg border border-rose-400/30 bg-rose-500/10 px-5 py-2.5 text-sm font-semibold text-rose-600 dark:text-rose-400 transition hover:bg-rose-500 hover:text-white disabled:cursor-not-allowed disabled:opacity-60"
            >
              {leaving ? (
                <Loader2 size={16} className="animate-spin" />
              ) : (
                <UserMinus size={16} />
              )}
              {leaving ? "Leaving..." : "Leave Event"}
            </button>
          </div>
        </div>

        {error && (
          <p className="mb-4 rounded-lg border border-rose-400/25 bg-rose-500/5 px-4 py-3 text-sm text-rose-600 dark:text-rose-300">
            {error}
          </p>
        )}

        {editing ? (
          <form
            onSubmit={handleSave}
            noValidate
            className="space-y-6 rounded-2xl border border-border bg-card p-6 sm:p-8"
          >
            {/* Title */}
            <div>
              <label className="mb-2 flex items-center gap-2 text-sm font-medium text-foreground/80">
                <CalendarDays size={16} className="text-emerald-600 dark:text-emerald-400" />
                Event Title <span className="text-red-400">*</span>
              </label>
              <input
                type="text"
                name="title"
                value={form.title}
                onChange={handleChange}
                placeholder="e.g. Community Tree Plantation"
                maxLength={100}
                className={inputClass("title")}
              />
              {errors.title && (
                <p className="mt-1 text-xs text-red-400">{errors.title}</p>
              )}
            </div>

            {/* Image */}
            <div>
              <label className="mb-2 flex items-center gap-2 text-sm font-medium text-foreground/80">
                <ImageIcon size={16} className="text-emerald-600 dark:text-emerald-400" />
                Event Image Link <span className="text-red-400">*</span>
              </label>
              <input
                type="url"
                name="image"
                value={form.image}
                onChange={handleChange}
                placeholder="https://example.com/event-image.jpg"
                className={inputClass("image")}
              />
              {errors.image && (
                <p className="mt-1 text-xs text-red-400">{errors.image}</p>
              )}
            </div>

            {/* Category + volunteers */}
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
              <div>
                <label className="mb-2 flex items-center gap-2 text-sm font-medium text-foreground/80">
                  <Tag size={16} className="text-emerald-600 dark:text-emerald-400" />
                  Event Category <span className="text-red-400">*</span>
                </label>
                <select
                  name="category"
                  value={form.category}
                  onChange={handleChange}
                  className={inputClass("category")}
                >
                  <option value="" disabled>
                    Select category
                  </option>
                  {form.category && !EVENT_CATEGORIES.includes(form.category) && (
                    <option value={form.category}>{form.category}</option>
                  )}
                  {EVENT_CATEGORIES.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
                {errors.category && (
                  <p className="mt-1 text-xs text-red-400">
                    {errors.category}
                  </p>
                )}
              </div>

              <div>
                <label className="mb-2 flex items-center gap-2 text-sm font-medium text-foreground/80">
                  <Users size={16} className="text-emerald-600 dark:text-emerald-400" />
                  Need Volunteers <span className="text-red-400">*</span>
                </label>
                <input
                  type="number"
                  name="needVolunteers"
                  value={form.needVolunteers}
                  onChange={handleChange}
                  min="1"
                  max="10000"
                  placeholder="e.g. 50"
                  className={inputClass("needVolunteers")}
                />
                {errors.needVolunteers && (
                  <p className="mt-1 text-xs text-red-400">
                    {errors.needVolunteers}
                  </p>
                )}
              </div>
            </div>

            {/* Date + time */}
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
              <div>
                <label className="mb-2 flex items-center gap-2 text-sm font-medium text-foreground/80">
                  <CalendarDays size={16} className="text-emerald-600 dark:text-emerald-400" />
                  Event Date <span className="text-red-400">*</span>
                </label>
                <input
                  type="date"
                  name="date"
                  value={form.date}
                  onChange={handleChange}
                  style={{ colorScheme: "dark" }}
                  className={inputClass("date")}
                />
                {errors.date && (
                  <p className="mt-1 text-xs text-red-400">{errors.date}</p>
                )}
              </div>

              <div>
                <label className="mb-2 flex items-center gap-2 text-sm font-medium text-foreground/80">
                  <Clock size={16} className="text-emerald-600 dark:text-emerald-400" />
                  Event Time
                </label>
                <input
                  type="time"
                  name="time"
                  value={form.time}
                  onChange={handleChange}
                  style={{ colorScheme: "dark" }}
                  className={inputClass("time")}
                />
              </div>
            </div>

            {/* Location */}
            <div>
              <label className="mb-2 flex items-center gap-2 text-sm font-medium text-foreground/80">
                <MapPin size={16} className="text-emerald-600 dark:text-emerald-400" />
                Event Location <span className="text-red-400">*</span>
              </label>
              <input
                type="text"
                name="location"
                value={form.location}
                onChange={handleChange}
                placeholder="e.g. Nilphamari, Bangladesh"
                maxLength={150}
                className={inputClass("location")}
              />
              {errors.location && (
                <p className="mt-1 text-xs text-red-400">{errors.location}</p>
              )}
            </div>

            {/* Description */}
            <div>
              <label className="mb-2 flex items-center gap-2 text-sm font-medium text-foreground/80">
                <FileText size={16} className="text-emerald-600 dark:text-emerald-400" />
                Event Description <span className="text-red-400">*</span>
              </label>
              <textarea
                name="description"
                value={form.description}
                onChange={handleChange}
                rows={5}
                maxLength={2000}
                placeholder="Describe your event, its purpose and how volunteers can contribute..."
                className={`${inputClass("description")} resize-y`}
              />
              {errors.description && (
                <p className="mt-1 text-xs text-red-400">
                  {errors.description}
                </p>
              )}
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-6 py-3 text-sm font-semibold text-white transition hover:bg-emerald-600 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {saving ? (
                  <Loader2 size={18} className="animate-spin" />
                ) : (
                  <Save size={18} />
                )}
                {saving ? "Saving..." : "Save Changes"}
              </button>

              <button
                type="button"
                onClick={cancelEdit}
                disabled={saving}
                className="inline-flex items-center gap-2 rounded-xl border border-border px-6 py-3 text-sm font-semibold text-muted-foreground transition hover:border-foreground/30 hover:text-foreground disabled:opacity-60"
              >
                <X size={18} />
                Cancel
              </button>
            </div>

            <p className="text-xs text-muted-foreground">
              Fields marked with * are required. This updates the shared event
              for everyone.
            </p>
          </form>
        ) : (
          <EventDetails id={event._id} />
        )}
      </div>
    </section>
  );
}
