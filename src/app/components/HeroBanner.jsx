
"use client";

import Image from "next/image";
import Link from "next/link";
import { Button, Chip } from "@heroui/react";
import {
    ArrowRight,
    Heart,
    CalendarDays,
    Users,
    HandHeart,
    TreePine,
    Utensils,
    Sparkles,
    MapPin,
    Droplets,
} from "lucide-react";

const categories = [
    {
        name: "Blood Donation",
        icon: Droplets,
    },
    {
        name: "Tree Plantation",
        icon: TreePine,
    },
    {
        name: "Food Distribution",
        icon: Utensils,
    },
    {
        name: "Social Welfare",
        icon: HandHeart,
    },
];

const stats = [
    {
        value: "120+",
        label: "Events Organized",
        icon: CalendarDays,
    },
    {
        value: "2.5K+",
        label: "Participants",
        icon: Users,
    },
    {
        value: "500+",
        label: "Volunteers",
        icon: Heart,
    },
];

const HeroBanner = () => {
    return (
        <section className="relative isolate overflow-hidden bg-background text-foreground">
            {/* Background Decorations */}
            <div className="absolute -left-32 top-10 h-80 w-80 rounded-full bg-emerald-500/15 blur-[100px]" />
            <div className="absolute -right-32 bottom-0 h-96 w-96 rounded-full bg-teal-500/15 blur-[120px]" />

            <div className="container relative mx-auto px-5 py-16 sm:px-8 sm:py-20 lg:px-10 lg:py-28">
                <div className="grid items-center gap-14 lg:grid-cols-2 lg:gap-12">

                    {/* Left Content */}
                    <div className="relative z-10 max-w-2xl">

                        <Chip
                            variant="bordered"
                            radius="full"
                            className="mb-6 border-emerald-500/30 bg-emerald-500/10 px-3 py-5 text-emerald-700 dark:text-emerald-300"
                        >
                            <span className="flex items-center gap-2 text-sm font-medium">
                                <Sparkles size={16} />
                                Together for a Better Society
                            </span>
                        </Chip>

                        <h1 className="text-4xl font-bold leading-tight tracking-tight sm:text-5xl lg:text-6xl">
                            Make a Difference,
                            <span className="mt-2 block bg-linear-to-r from-emerald-500 to-teal-600 dark:from-emerald-300 dark:to-teal-400 bg-clip-text text-transparent">
                                Create an Impact.
                            </span>
                        </h1>

                        <p className="mt-6 max-w-xl text-base leading-8 text-muted-foreground sm:text-lg">
                            Discover meaningful social events, join community campaigns,
                            volunteer for a better cause, and become a part of positive
                            change. Together, we can build a better society.
                        </p>

                        {/* Event Categories */}
                        <div className="mt-7 flex flex-wrap gap-3">
                            {categories.map((category) => {
                                const Icon = category.icon;

                                return (
                                    <div
                                        key={category.name}
                                        className="flex items-center gap-2 rounded-full border border-border bg-muted px-3 py-2 text-xs font-medium text-foreground/80 backdrop-blur-md sm:text-sm"
                                    >
                                        <Icon size={15} className="text-emerald-600 dark:text-emerald-400" />
                                        {category.name}
                                    </div>
                                );
                            })}
                        </div>

                        {/* CTA Buttons */}
                        <div className="mt-9 flex flex-col gap-4 sm:flex-row">
                            <Button
                                as={Link}
                                href="/events"
                                color="primary"
                                size="lg"
                                radius="full"
                                className="bg-linear-to-r from-emerald-500 to-teal-600 px-7 font-semibold text-white shadow-lg shadow-emerald-500/20"
                                endContent={<ArrowRight size={18} />}
                            >
                                Explore Events
                            </Button>

                            <Button
                                as={Link}
                                href="/volunteer"
                                size="lg"
                                radius="full"
                                variant="bordered"
                                className="border-border bg-muted px-7 font-semibold text-foreground hover:bg-muted/70"
                                startContent={<Heart size={17} />}
                            >
                                Become a Volunteer
                            </Button>
                        </div>

                        {/* Statistics */}
                        <div className="mt-12 grid grid-cols-3 gap-4 border-t border-border pt-8">
                            {stats.map((stat) => {
                                const Icon = stat.icon;

                                return (
                                    <div key={stat.label}>
                                        <div className="mb-2 flex items-center gap-2 text-emerald-600 dark:text-emerald-400">
                                            <Icon size={17} />
                                            <span className="text-xl font-bold text-foreground sm:text-2xl">
                                                {stat.value}
                                            </span>
                                        </div>

                                        <p className="text-xs text-muted-foreground sm:text-sm">
                                            {stat.label}
                                        </p>
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    {/* Right Image */}
                    <div className="relative mx-auto w-full max-w-xl lg:ml-auto">

                        {/* Image Background */}
                        <div className="absolute -inset-4 rounded-[2rem] bg-linear-to-br from-emerald-400/20 to-teal-500/10 blur-2xl" />

                        <div className="relative aspect-[4/4.2] overflow-hidden rounded-[2rem] border border-border shadow-2xl shadow-black/30">
                            <Image
                                src="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTI_6ig3OSv9ezr3XX-jJivr4RQeX9HpTAEPzFwFqz6Q1XseSwfNAa1VQc&s=10"
                                alt="Volunteers working together for social development"
                                fill
                                preload
                               sizes="(max-width: 600px) 100vw, 50vw"
                                className="object-cover"
                            />

                            <div className="absolute inset-0 bg-linear-to-t from-black/70 via-transparent to-transparent" />

                            {/* Image Caption */}
                            <div className="absolute bottom-7 left-6 right-6 text-white">
                                <div className="flex items-center gap-2 text-sm font-medium text-emerald-300">
                                    <MapPin size={16} />
                                    <span>Community • Humanity • Togetherness</span>
                                </div>

                                <h2 className="mt-2 text-2xl font-bold sm:text-3xl">
                                    Small Actions,
                                    <br />
                                    Big Changes.
                                </h2>
                            </div>
                        </div>

                        {/* Floating Glass Card - Bottom Right */}
                        <div className="absolute -bottom-7 -right-3 z-20 max-w-60 rounded-2xl border border-border bg-card/90 p-4 shadow-xl backdrop-blur-xl sm:-right-8 sm:max-w-67.5">
                            <div className="flex items-center gap-3">
                                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-emerald-400/20 text-emerald-600 dark:text-emerald-300">
                                    <Heart size={23} fill="currentColor" />
                                </div>

                                <div>
                                    <p className="text-sm font-bold text-foreground">
                                        Be the Reason
                                    </p>
                                    <p className="text-xs text-muted-foreground">
                                        Someone Smiles Today
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Floating Top Badge */}
                        <div className="absolute -right-2 -top-5 z-20 rounded-2xl border border-border bg-card/90 px-4 py-3 shadow-xl backdrop-blur-xl sm:-right-5">
                            <div className="flex items-center gap-2">
                                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-400/20 text-emerald-600 dark:text-emerald-300">
                                    <Users size={17} />
                                </div>
                                <div>
                                    <p className="text-sm font-bold text-foreground">Join Us</p>
                                    <p className="text-[11px] text-muted-foreground">
                                        Make an Impact
                                    </p>
                                </div>
                            </div>
                        </div>

                    </div>
                </div>
            </div>
        </section>
    );
};

export default HeroBanner;
