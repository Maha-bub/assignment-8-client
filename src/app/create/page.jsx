
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
    CalendarPlus,
    Image as ImageIcon,
    MapPin,
    Users,
    Tag,
    FileText,
    Loader2,
} from "lucide-react";



const initialErrors = {};

const categories = [
    "Environment",
    "Education",
    "Health",
    "Community",
    "Technology",
    "Social Work",
    "Other",
];

export default function CreateEventForm() {
    const router = useRouter();

    const [loading, setLoading] = useState(false);
    const [errors, setErrors] = useState(initialErrors);
    const [success, setSuccess] = useState("");
    const [serverError, setServerError] = useState("");

    const validateForm = (data) => {
        const newErrors = {};

        if (!data.title.trim()) {
            newErrors.title = "Event title is required";
        } else if (data.title.trim().length < 5) {
            newErrors.title = "Title must be at least 5 characters";
        }

        if (!data.imageLink.trim()) {
            newErrors.imageLink = "Image link is required";
        } else {
            try {
                const url = new URL(data.imageLink);
                if (!["http:", "https:"].includes(url.protocol)) {
                    newErrors.imageLink = "Enter a valid image URL";
                }
            } catch {
                newErrors.imageLink = "Enter a valid image URL";
            }
        }

        if (!data.eventCategory) {
            newErrors.eventCategory = "Please select a category";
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

        setErrors({});
        setSuccess("");
        setServerError("");

        // Collect all form entries
        const formData = new FormData(event.currentTarget);

        const eventData = Object.fromEntries(formData.entries());

        // Validate form data
        const validationErrors = validateForm(eventData);

        if (Object.keys(validationErrors).length > 0) {
            setErrors(validationErrors);
            return;
        }

        // Convert volunteers to number
        const payload = {
            ...eventData,
            title: eventData.title.trim(),
            imageLink: eventData.imageLink.trim(),
            location: eventData.location.trim(),
            description: eventData.description.trim(),
            needVolunteers: Number(eventData.needVolunteers),
        };

        try {
            setLoading(true);

            const response = await fetch("/api/events", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(payload),
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message || "Failed to create event");
            }

            // Success toast
            toast.success("Event created successfully!");

            // Reset form
            event.currentTarget.reset();

            // Redirect to upcoming events
            router.push("/events");
          

        } catch (error) {
            setServerError(error.message || "Something went wrong");
        } finally {
            setLoading(false);
        }
    };

    const inputClass = (field) =>
        `w-full rounded-xl border bg-[#0d211c] px-4 py-3 text-sm text-white outline-none transition placeholder:text-gray-500 focus:border-emerald-500 ${errors[field] ? "border-red-500" : "border-white/10"
        }`;

    return (
        <section className="min-h-screen bg-[#071a16] px-4 py-12 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-3xl">

                {/* Heading */}
                <div className="mb-8 text-center">
                    <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-500/10 text-emerald-400">
                        <CalendarPlus size={28} />
                    </div>

                    <h1 className="text-3xl font-bold text-white sm:text-4xl">
                        Create an Event
                    </h1>

                    <p className="mt-3 text-sm text-gray-400 sm:text-base">
                        Bring people together and make a positive impact in your community.
                    </p>
                </div>

                {/* Form Card */}
                <div className="rounded-2xl border border-white/10 bg-[#0b201a] p-5 shadow-xl sm:p-8">
                    <form onSubmit={handleSubmit} noValidate className="space-y-6">

                        {/* Event Title */}
                        <div>
                            <label className="mb-2 flex items-center gap-2 text-sm font-medium text-gray-200">
                                <CalendarPlus size={16} className="text-emerald-400" />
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
                            <label className="mb-2 flex items-center gap-2 text-sm font-medium text-gray-200">
                                <ImageIcon size={16} className="text-emerald-400" />
                                Event Image Link <span className="text-red-400">*</span>
                            </label>

                            <input
                                type="url"
                                name="imageLink"
                                placeholder="https://example.com/event-image.jpg"
                                className={inputClass("imageLink")}
                            />

                            {errors.imageLink && (
                                <p className="mt-1 text-xs text-red-400">
                                    {errors.imageLink}
                                </p>
                            )}
                        </div>

                        {/* Category & Volunteers */}
                        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">

                            <div>
                                <label className="mb-2 flex items-center gap-2 text-sm font-medium text-gray-200">
                                    <Tag size={16} className="text-emerald-400" />
                                    Event Category <span className="text-red-400">*</span>
                                </label>

                                <select
                                    name="eventCategory"
                                    defaultValue=""
                                    className={inputClass("eventCategory")}
                                >
                                    <option value="" disabled>
                                        Select category
                                    </option>

                                    {categories.map((category) => (
                                        <option key={category} value={category}>
                                            {category}
                                        </option>
                                    ))}
                                </select>

                                {errors.eventCategory && (
                                    <p className="mt-1 text-xs text-red-400">
                                        {errors.eventCategory}
                                    </p>
                                )}
                            </div>

                            <div>
                                <label className="mb-2 flex items-center gap-2 text-sm font-medium text-gray-200">
                                    <Users size={16} className="text-emerald-400" />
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

                        {/* Location */}
                        <div>
                            <label className="mb-2 flex items-center gap-2 text-sm font-medium text-gray-200">
                                <MapPin size={16} className="text-emerald-400" />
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
                            <label className="mb-2 flex items-center gap-2 text-sm font-medium text-gray-200">
                                <FileText size={16} className="text-emerald-400" />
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
                        {success && (
                            <p className="rounded-lg bg-emerald-500/10 p-3 text-sm text-emerald-400">
                                {success}
                            </p>
                        )}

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

                        <p className="text-center text-xs text-gray-500">
                            Fields marked with * are required.
                        </p>
                    </form>
                </div>
            </div>
        </section>
    );
}
