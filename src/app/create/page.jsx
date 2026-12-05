
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
    CalendarPlus,
    CalendarDays,
    Clock,
    Image as ImageIcon,
    MapPin,
    Users,
    Tag,
    FileText,
    Loader2,
} from "lucide-react";
import { EVENT_CATEGORIES } from "@/lib/event-categories";
import { EXTERNAL_API_URL } from "@/lib/external-api";
import toast from "react-hot-toast";

const initialErrors = {};

// Date-only UTC string — same boundary GET /api/events uses for its $gte filter
const today = new Date().toISOString().slice(0, 10);

export default function CreateEventForm() {
    const router = useRouter();

    const [loading, setLoading] = useState(false);
    const [errors, setErrors] = useState(initialErrors);
    const [serverError, setServerError] = useState("");

    const validateForm = (data) => {
        const newErrors = {};

        if (!data.title.trim()) {
            newErrors.title = "Event title is required";
        } else if (data.title.trim().length < 5) {
            newErrors.title = "Title must be at least 5 characters";
        }

        if (!data.image.trim()) {
            newErrors.image = "Image link is required";
        } else {
            try {
                const url = new URL(data.image);
                if (!["http:", "https:"].includes(url.protocol)) {
                    newErrors.image = "Enter a valid image URL";
                }
            } catch {
                newErrors.image = "Enter a valid image URL";
            }
        }

        if (!data.category) {
            newErrors.category = "Please select a category";
        }

        if (!data.date) {
            newErrors.date = "Event date is required";
        } else if (data.date < today) {
            newErrors.date = "Date cannot be in the past";
        }

        if (!data.location.trim()) {
            newErrors.location = "Event location is required";
        }

        if (!data.description.trim()) {
            newErrors.description = "Description is required";
        } else if (data.description.trim().length < 20) {
            newErrors.description =
                "Description must be at least 20 characters";
        }

        if (!data.needVolunteers || Number(data.needVolunteers) < 1) {
            newErrors.needVolunteers =
                "At least 1 volunteer is required";
        }

        return newErrors;
    };

    const handleSubmit = async (event) => {
        event.preventDefault();

        // Capture before any await — e.currentTarget is null once the handler yields
        const form = event.currentTarget;

        setErrors({});
        setServerError("");

        // Collect all form entries
        const formData = new FormData(form);

        const eventData = Object.fromEntries(formData.entries());

        // Validate form data
        const validationErrors = validateForm(eventData);

        if (Object.keys(validationErrors).length > 0) {
            setErrors(validationErrors);
            toast.error(Object.values(validationErrors)[0]);
            return;
        }

        // Convert volunteers to number
        const payload = {
            ...eventData,
            title: eventData.title.trim(),
            image: eventData.image.trim(),
            location: eventData.location.trim(),
            description: eventData.description.trim(),
            needVolunteers: Number(eventData.needVolunteers),
        };

        try {
            setLoading(true);

            const response = await fetch(`${EXTERNAL_API_URL}/event`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(payload),
            });

            // Read the body exactly once (a second .json() throws "already been read")
            const result = await response.json().catch(() => ({}));

            if (!response.ok) {
                throw new Error(result.message || "Failed to create event");
            }

            // Reset form and go to the home page, where Upcoming Events lives
            form.reset();
            toast.success("Event created successfully");
            router.push("/");
        } catch (error) {
            const message = error instanceof TypeError
                ? "Could not reach the events API. Make sure the Express server is running and NEXT_PUBLIC_API_URL points to it."
                : error.message || "Something went wrong";
            setServerError(message);
            toast.error(message);
        } finally {
            setLoading(false);
        }
    };

    const inputClass = (field) =>
        `w-full rounded-xl border bg-muted px-4 py-3 text-sm text-foreground outline-none transition placeholder:text-muted-foreground focus:border-emerald-500 ${errors[field] ? "border-red-500" : "border-border"
        }`;

    return (
        <section className="min-h-screen bg-background px-4 py-12 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-3xl">

                {/* Heading */}
                <div className="mb-8 text-center">
                    <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                        <CalendarPlus size={28} />
                    </div>

                    <h1 className="text-3xl font-bold text-foreground sm:text-4xl">
                        Create an Event
                    </h1>

                    <p className="mt-3 text-sm text-muted-foreground sm:text-base">
                        Bring people together and make a positive impact in your community.
                    </p>
                </div>

                {/* Form Card */}
                <div className="rounded-2xl border border-border bg-card p-5 shadow-xl sm:p-8">
                    <form onSubmit={handleSubmit} noValidate className="space-y-6">

                        {/* Event Title */}
                        <div>
                            <label className="mb-2 flex items-center gap-2 text-sm font-medium text-foreground/80">
                                <CalendarPlus size={16} className="text-emerald-600 dark:text-emerald-400" />
                                Event Title <span className="text-red-400">*</span>
                            </label>

                            <input
                                type="text"
                                name="title"
                                placeholder="e.g. Community Tree Plantation"
                                className={inputClass("title")}
                                maxLength={100}
                            />

                            {errors.title && (
                                <p className="mt-1 text-xs text-red-400">{errors.title}</p>
                            )}
                        </div>

                        {/* Image Link */}
                        <div>
                            <label className="mb-2 flex items-center gap-2 text-sm font-medium text-foreground/80">
                                <ImageIcon size={16} className="text-emerald-600 dark:text-emerald-400" />
                                Event Image Link <span className="text-red-400">*</span>
                            </label>

                            <input
                                type="url"
                                name="image"
                                placeholder="https://example.com/event-image.jpg"
                                className={inputClass("image")}
                            />

                            {errors.image && (
                                <p className="mt-1 text-xs text-red-400">
                                    {errors.image}
                                </p>
                            )}
                        </div>

                        {/* Category & Volunteers */}
                        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">

                            <div>
                                <label className="mb-2 flex items-center gap-2 text-sm font-medium text-foreground/80">
                                    <Tag size={16} className="text-emerald-600 dark:text-emerald-400" />
                                    Event Category <span className="text-red-400">*</span>
                                </label>

                                <select
                                    name="category"
                                    defaultValue=""
                                    className={inputClass("category")}
                                >
                                    <option value="" disabled>
                                        Select category
                                    </option>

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

                        {/* Date & Time */}
                        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                            <div>
                                <label className="mb-2 flex items-center gap-2 text-sm font-medium text-foreground/80">
                                    <CalendarDays size={16} className="text-emerald-600 dark:text-emerald-400" />
                                    Event Date <span className="text-red-400">*</span>
                                </label>

                                <input
                                    type="date"
                                    name="date"
                                    min={today}
                                    style={{ colorScheme: "dark" }}
                                    className={inputClass("date")}
                                />

                                {errors.date && (
                                    <p className="mt-1 text-xs text-red-400">
                                        {errors.date}
                                    </p>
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
                                placeholder="e.g. Nilphamari, Bangladesh"
                                className={inputClass("location")}
                                maxLength={150}
                            />

                            {errors.location && (
                                <p className="mt-1 text-xs text-red-400">
                                    {errors.location}
                                </p>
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

                        {/* Feedback */}
                        {serverError && (
                            <p className="rounded-lg bg-red-500/10 p-3 text-sm text-red-400">
                                {serverError}
                            </p>
                        )}

                        {/* Submit Button */}
                        <button
                            type="submit"
                            disabled={loading}
                            className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 px-6 py-3.5 font-semibold text-[#071a16] transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            {loading ? (
                                <>
                                    <Loader2 size={18} className="animate-spin" />
                                    Creating Event...
                                </>
                            ) : (
                                <>
                                    <CalendarPlus size={18} />
                                    Create Event
                                </>
                            )}
                        </button>

                        <p className="text-center text-xs text-muted-foreground">
                            Fields marked with * are required.
                        </p>
                    </form>
                </div>
            </div>
        </section>
    );
}
