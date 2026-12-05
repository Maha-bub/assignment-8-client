
import Image from "next/image";
import Link from "next/link";

import {
    CalendarDays,
    Image as ImageIcon,
    Maximize2,
    X,
    ChevronLeft,
    ChevronRight,
} from "lucide-react";

const EventGallery = () => {

    // Static Gallery Data

    const galleryData = [
        {
            id: 1,
            title: "Community Blood Donation Camp",
            category: "Blood Donation",
            date: "04 Dec 2026",
            image: "https://images.unsplash.com/photo-1615461066841-6116e61058f4",
        },
        {
            id: 2,
            title: "Winter Clothes Distribution Program",
            category: "Charity",
            date: "28 Nov 2026",
            image: "https://images.unsplash.com/photo-1489493585363-d69421e0edd3",
        },
        {
            id: 3,
            title: "Community Food Distribution",
            category: "Food Donation",
            date: "20 Nov 2026",
            image: "https://images.unsplash.com/photo-1593113598332-cd288d649433",
        },
        {
            id: 4,
            title: "Save Trees Plantation Campaign",
            category: "Environment",
            date: "15 Nov 2026",
            image: "https://images.unsplash.com/photo-1511497584788-876760111969",
        },
        {
            id: 5,
            title: "Children Education Support Program",
            category: "Education",
            date: "10 Nov 2026",
            image: "https://images.unsplash.com/photo-1509062522246-3755977927d7",
        },
        {
            id: 6,
            title: "Flood Relief & Community Support",
            category: "Relief",
            date: "05 Nov 2026",
            image: "https://images.unsplash.com/photo-1469571486292-0ba58a3f068b",
        },
        {
            id: 7,
            title: "Free Community Health Awareness Camp",
            category: "Healthcare",
            date: "25 Oct 2026",
            image: "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d",
        },
        {
            id: 8,
            title: "Neighborhood Cleaning Campaign",
            category: "Environment",
            date: "18 Oct 2026",
            image: "https://images.unsplash.com/photo-1532996122724-e3c354a0b15b",
        },
    ];

    const categories = [
        "All",
        ...new Set(galleryData.map((item) => item.category)),
    ];

    return (
        <section className="relative min-h-screen overflow-hidden bg-[#071a16] px-5 py-20 sm:px-8 lg:px-10 lg:py-28">

            {/* Background Decorations */}
            <div className="pointer-events-none absolute -left-40 top-20 h-80 w-80 rounded-full bg-emerald-500/10 blur-[120px]" />

            <div className="pointer-events-none absolute -right-40 bottom-10 h-80 w-80 rounded-full bg-teal-500/10 blur-[120px]" />

            <div className="relative mx-auto max-w-7xl">

                {/* Heading */}
                <div className="mx-auto mb-14 max-w-2xl text-center">

                    <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-emerald-400/20 bg-emerald-400/5 px-4 py-2 text-sm font-medium text-emerald-300">
                        <ImageIcon size={16} />
                        Event Memories
                    </div>

                    <h2 className="text-3xl font-bold leading-tight text-white sm:text-4xl lg:text-5xl">
                        Explore Our
                        <span className="mt-2 block bg-linear-to-r from-emerald-300 to-teal-400 bg-clip-text text-transparent">
                            Event Gallery
                        </span>
                    </h2>

                    <p className="mt-5 text-sm leading-7 text-gray-400 sm:text-base">
                        Explore memorable moments, experiences and
                        stories from our community events.
                        Every picture tells a story.
                    </p>
                </div>

                {/* Category Badges */}
                <div className="mb-10 flex flex-wrap justify-center gap-2">

                    {categories.map((category) => (
                        <span
                            key={category}
                            className={`rounded-full border px-5 py-2 text-sm font-medium ${category === "All"
                                ? "border-emerald-400 bg-emerald-500 text-white"
                                : "border-white/10 bg-white/[0.04] text-gray-400"
                                }`}
                        >
                            {category}
                        </span>
                    ))}

                </div>

                {/* Gallery Header */}
                <div className="mb-6 flex items-center justify-between">

                    <p className="text-sm text-gray-400">
                        Showing{" "}
                        <span className="font-semibold text-emerald-400">
                            {galleryData.length}
                        </span>{" "}
                        memories
                    </p>

                    <div className="flex items-center gap-2 text-sm text-gray-500">
                        <ImageIcon size={16} />
                        Our Gallery
                    </div>
                </div>

                {/* Gallery Grid */}
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">

                    {galleryData.map((event, index) => {

                        const previous =
                            galleryData[
                            (index - 1 + galleryData.length) %
                            galleryData.length
                            ];

                        const next =
                            galleryData[
                            (index + 1) % galleryData.length
                            ];

                        return (
                            <div key={event.id}>

                                {/* Gallery Card */}
                                <Link
                                    href={`#gallery-${event.id}`}
                                    className="group block overflow-hidden rounded-2xl border border-white/10 bg-white/[0.035] transition-all duration-500 hover:-translate-y-2 hover:border-emerald-400/40 hover:shadow-xl hover:shadow-emerald-950/30"
                                >
                                    <div className="relative aspect-[4/3] overflow-hidden">

                                        <Image
                                            src={event.image}
                                            alt={event.title}
                                            fill
                                            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                                            className="object-cover transition-transform duration-700 group-hover:scale-110"
                                        />

                                        <div className="absolute inset-0 bg-linear-to-t from-black/80 via-black/10 to-transparent" />

                                        <span className="absolute left-3 top-3 rounded-full border border-white/20 bg-black/40 px-3 py-1 text-xs font-medium text-emerald-300 backdrop-blur-md">
                                            {event.category}
                                        </span>

                                        <div className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-white/15 text-white opacity-0 backdrop-blur-md transition-all group-hover:opacity-100">
                                            <Maximize2 size={17} />
                                        </div>

                                        <div className="absolute inset-x-0 bottom-0 p-4">

                                            <h3 className="line-clamp-2 text-base font-bold text-white">
                                                {event.title}
                                            </h3>

                                            <div className="mt-2 flex items-center gap-2 text-xs text-gray-300">
                                                <CalendarDays size={14} />
                                                {event.date}
                                            </div>

                                        </div>
                                    </div>
                                </Link>

                                {/* Lightbox */}
                                <div
                                    id={`gallery-${event.id}`}
                                    className="fixed inset-0 z-50 hidden items-center justify-center bg-black/95 p-4 backdrop-blur-md [&:target]:flex"
                                >

                                    {/* Close */}
                                    <Link
                                        href="#"
                                        aria-label="Close gallery"
                                        className="absolute right-5 top-5 z-20 flex h-11 w-11 items-center justify-center rounded-full border border-white/10 bg-white/10 text-white transition hover:bg-rose-500"
                                    >
                                        <X size={22} />
                                    </Link>

                                    {/* Previous */}
                                    <Link
                                        href={`#gallery-${previous.id}`}
                                        aria-label="Previous image"
                                        className="absolute left-3 top-1/2 z-20 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/10 bg-white/10 text-white transition hover:bg-emerald-500 sm:left-8"
                                    >
                                        <ChevronLeft size={25} />
                                    </Link>

                                    {/* Preview */}
                                    <div className="w-full max-w-5xl">

                                        <div className="relative mx-auto aspect-video max-h-[75vh] w-full overflow-hidden rounded-xl bg-black">

                                            <Image
                                                src={event.image}
                                                alt={event.title}
                                                fill
                                                sizes="90vw"
                                                className="object-contain"
                                            />

                                        </div>

                                        <div className="mt-5 text-center">

                                            <h3 className="text-xl font-bold text-white">
                                                {event.title}
                                            </h3>

                                            <p className="mt-2 text-sm text-gray-400">
                                                {event.category} • {event.date}
                                            </p>

                                            <p className="mt-2 text-xs text-gray-500">
                                                {index + 1} / {galleryData.length}
                                            </p>

                                        </div>
                                    </div>

                                    {/* Next */}
                                    <Link
                                        href={`#gallery-${next.id}`}
                                        aria-label="Next image"
                                        className="absolute right-3 top-1/2 z-20 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/10 bg-white/10 text-white transition hover:bg-emerald-500 sm:right-8"
                                    >
                                        <ChevronRight size={25} />
                                    </Link>

                                </div>

                            </div>
                        );
                    })}

                </div>

            </div>
        </section>
    );
};

export default EventGallery;
