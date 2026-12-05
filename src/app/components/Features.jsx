
import Link from "next/link";
import {
    ArrowRight,
    CalendarDays,
    Users,
    Droplets,
    TreePine,
    Utensils,
    HandHeart,
    Sparkles,
    CheckCircle2,
} from "lucide-react";

const features = [
       {
        icon: CalendarDays,
        title: "Discover Social Events",
        description:
            "Explore meaningful events and community activities happening around you. Find opportunities to participate and make a difference.",
        color: "bg-emerald-400/10 text-emerald-600 dark:text-emerald-400",
        link: "/events",
    },
    {
        icon: Users,
        title: "Join Volunteer Community",
        description:
            "Connect with passionate volunteers, work together on social initiatives, and become part of a community that cares.",
        color: "bg-teal-400/10 text-teal-600 dark:text-teal-400",
        link: "/volunteer",
    },
    {
        icon: Droplets,
        title: "Blood Donation Network",
        description:
            "Support life-saving blood donation initiatives and connect with people who are ready to help those in need.",
        color: "bg-rose-400/10 text-rose-600 dark:text-rose-400",
        link: "/events",
    },
    {
        icon: TreePine,
        title: "Environmental Campaigns",
        description:
            "Participate in tree plantation, environmental awareness, and sustainability campaigns for a greener future.",
        color: "bg-lime-400/10 text-lime-600 dark:text-lime-400",
        link: "/events",
    },
    {
        icon: Utensils,
        title: "Food Distribution",
        description:
            "Take part in food distribution programs and help provide essential support to underprivileged communities.",
        color: "bg-orange-400/10 text-orange-600 dark:text-orange-400",
        link: "/events",
    },
    {
        icon: HandHeart,
        title: "Track Your Impact",
        description:
            "Keep track of your participation, contributions, and volunteering activities while seeing the difference you create.",
        color: "bg-sky-400/10 text-sky-400",
        link: "/dashboard",
    },
];

const Features = () => {
    return (
        <section className="relative overflow-hidden bg-background px-5 py-20 sm:px-8 lg:px-10 lg:py-28">

            {/* Background Decorations */}
            <div className="pointer-events-none absolute -left-40 top-20 h-80 w-80 rounded-full bg-emerald-500/10 blur-[120px]" />
            <div className="pointer-events-none absolute -right-40 bottom-10 h-80 w-80 rounded-full bg-teal-500/10 blur-[120px]" />

            <div className="relative mx-auto max-w-7xl">

                {/* Section Heading */}
                <div className="mx-auto mb-16 max-w-2xl text-center">

                    <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-emerald-400/20 bg-emerald-400/5 px-4 py-2 text-sm font-medium text-emerald-700 dark:text-emerald-300">
                        <Sparkles size={16} />
                        What We Offer
                    </div>

                    <h2 className="text-3xl font-bold leading-tight text-foreground sm:text-4xl lg:text-5xl">
                        Everything You Need to
                        <span className="mt-2 block bg-linear-to-r from-emerald-500 to-teal-600 dark:from-emerald-300 dark:to-teal-400 bg-clip-text text-transparent">
                            Make a Difference
                        </span>
                    </h2>

                    <p className="mt-5 text-sm leading-7 text-muted-foreground sm:text-base">
                        From discovering social events to joining volunteer
                        campaigns, explore the tools and opportunities that
                        help you create a positive impact in your community.
                    </p>
                </div>

                {/* Features Grid */}
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">

                    {features.map((feature, index) => {
                        const Icon = feature.icon;

                        return (
                            <div
                                key={feature.title}
                                className="group relative overflow-hidden rounded-2xl border border-border bg-card p-7 transition-all duration-300 hover:-translate-y-2 hover:border-emerald-400/30 hover:bg-emerald-400/4.5 hover:shadow-xl hover:shadow-emerald-500/10"
                            >
                                {/* Hover Decoration */}
                                <div className="pointer-events-none absolute -right-12 -top-12 h-32 w-32 rounded-full bg-emerald-400/0 blur-3xl transition-all duration-500 group-hover:bg-emerald-400/10" />

                                {/* Icon */}
                                <div className={`relative mb-6 flex h-14 w-14 items-center justify-center rounded-2xl ${feature.color} transition-transform duration-300 group-hover:scale-110`}>
                                    <Icon size={27} strokeWidth={1.8} />
                                </div>

                                {/* Content */}
                                <div className="relative">
                                    <h3 className="mb-3 text-xl font-semibold text-foreground transition-colors group-hover:text-emerald-700 dark:group-hover:text-emerald-300">
                                        {feature.title}
                                    </h3>

                                    <p className="min-h-25 text-sm leading-7 text-muted-foreground">
                                        {feature.description}
                                    </p>

                                    {/* Learn More */}
                                    <Link
                                        href={feature.link}
                                        className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-emerald-600 transition-all group-hover:gap-3 group-hover:text-emerald-700 dark:text-emerald-400 dark:group-hover:text-emerald-300"
                                    >
                                        Learn More
                                        <ArrowRight size={16} />
                                    </Link>
                                </div>

                                {/* Card Number */}
                                <span className="absolute bottom-5 right-6 text-5xl font-bold text-foreground/[0.06]">
                                    0{index + 1}
                                </span>
                            </div>
                        );
                    })}

                </div>

                {/* Bottom CTA */}
                <div className="mt-14 flex flex-col items-center justify-between gap-6 rounded-3xl border border-emerald-400/15 bg-linear-to-r from-emerald-500/10 via-transparent to-teal-500/10 p-8 sm:p-10 lg:flex-row">

                    <div className="max-w-xl">
                        <div className="mb-3 flex items-center gap-2 text-sm font-medium text-emerald-700 dark:text-emerald-300">
                            <CheckCircle2 size={17} />
                            Be Part of Positive Change
                        </div>

                        <h3 className="text-2xl font-bold text-foreground sm:text-3xl">
                            Your Small Contribution
                            <span className="text-emerald-600 dark:text-emerald-400"> Matters.</span>
                        </h3>

                        <p className="mt-3 text-sm leading-7 text-muted-foreground">
                            Find an event, meet like-minded people, and start
                            making a positive impact today.
                        </p>
                    </div>

                    <Link
                        href="/events"
                        className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-linear-to-r from-emerald-500 to-teal-600 px-7 py-3 text-sm font-semibold text-white shadow-lg shadow-emerald-500/20 transition-all duration-300 hover:scale-105 hover:shadow-emerald-500/30"
                    >
                        Explore All Events
                        <ArrowRight size={18} />
                    </Link>

                </div>

            </div>
        </section>
    );
};

export default Features;
