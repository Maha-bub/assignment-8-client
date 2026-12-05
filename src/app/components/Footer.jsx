
"use client";

import { Button, Link } from "@heroui/react";
import {
    Heart,
    Mail,
    MapPin,
    Phone,
    ArrowRight,
    HandHeart,
    Droplets,
    TreePine,
    Utensils,
    Users,
    Sparkles,
} from "lucide-react";

import {
    FaFacebookF,
    FaInstagram,
    FaXTwitter,
} from "react-icons/fa6";

const Footer = () => {
    const socialLinks = [
        {
            icon: FaFacebookF,
            href: "https://facebook.com",
            label: "Facebook",
        },
        {
            icon: FaInstagram,
            href: "https://instagram.com",
            label: "Instagram",
        },
        {
            icon: FaXTwitter,
            href: "https://x.com",
            label: "X",
        },
    ];

    const quickLinks = [
        { name: "Home", href: "/" },
        { name: "About Us", href: "/about" },
        { name: "Explore Events", href: "/events" },
        { name: "Our Campaigns", href: "/campaigns" },
        { name: "Contact Us", href: "/contact" },
    ];

    const getInvolvedLinks = [
        { name: "Become a Volunteer", href: "/volunteer" },
        { name: "Blood Donation", href: "/events" },
        { name: "Tree Plantation", href: "/events" },
        { name: "Food Distribution", href: "/events" },
        { name: "Community Support", href: "/events" },
    ];

    return (
        <footer className="relative overflow-hidden border-t border-emerald-400/10 bg-background text-foreground">

            {/* Background Decorations */}
            <div className="pointer-events-none absolute -left-40 -top-40 h-96 w-96 rounded-full bg-emerald-500/10 blur-[120px]" />
            <div className="pointer-events-none absolute -bottom-40 -right-40 h-96 w-96 rounded-full bg-teal-500/10 blur-[120px]" />

            <div className="relative mx-auto max-w-7xl px-5 pb-8 pt-16 sm:px-8 lg:px-10">

                {/* Footer Top Heading */}
                <div className="mb-14 flex flex-col justify-between gap-6 border-b border-border pb-10 md:flex-row md:items-center">
                    <div>
                        <div className="mb-3 flex items-center gap-2 text-sm font-semibold uppercase tracking-widest text-emerald-600 dark:text-emerald-400">
                            <Sparkles size={16} />
                            Together We Can
                        </div>

                        <h2 className="max-w-2xl text-2xl font-bold leading-tight sm:text-3xl">
                            Small Actions,
                            <span className="text-emerald-600 dark:text-emerald-400">
                                {" "}Big Changes.
                            </span>
                        </h2>

                        <p className="mt-3 max-w-xl text-sm leading-7 text-muted-foreground">
                            Join hands with our community and become a part
                            of positive social change.
                        </p>
                    </div>

                    <Button
                        as={Link}
                        href="/volunteer"
                        size="lg"
                        radius="full"
                        className="w-fit bg-linear-to-r from-emerald-500 to-teal-600 px-7 font-semibold text-white shadow-lg shadow-emerald-500/20"
                        endContent={<ArrowRight size={18} />}
                    >
                        Join Our Community
                    </Button>
                </div>

                {/* Main Footer - 4 Columns */}
                <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">

                    {/* Column 1: Brand */}
                    <div className="space-y-5">

                        <Link
                            href="/"
                            className="inline-flex items-center gap-3 text-foreground"
                        >
                            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-linear-to-br from-emerald-400 to-teal-600 text-white shadow-lg shadow-emerald-500/20">
                                <Heart size={25} fill="currentColor" />
                            </div>

                            <span className="text-xl font-bold tracking-tight">
                                Social<span className="text-emerald-600 dark:text-emerald-400">Connect</span>
                            </span>
                        </Link>

                        <p className="max-w-xs text-sm leading-7 text-muted-foreground">
                            Connecting people through meaningful events,
                            volunteer opportunities, and community initiatives.
                            Together, let&apos;s create a positive impact on society.
                        </p>

                        {/* Social Links */}
                        <div className="flex items-center gap-3 pt-2">
                            {socialLinks.map(({ icon: Icon, href, label }) => (
                                <Link
                                    key={label}
                                    href={href}
                                    aria-label={label}
                                    isExternal
                                    className="flex h-10 w-10 items-center justify-center rounded-full border border-emerald-400/15 bg-muted text-muted-foreground transition duration-300 hover:border-emerald-400/50 hover:bg-emerald-400/10 hover:text-emerald-700 dark:hover:text-emerald-300"
                                >
                                    <Icon size={17} />
                                </Link>
                            ))}
                        </div>
                    </div>

                    {/* Column 2: Quick Links */}
                    <div>
                        <h3 className="mb-6 flex items-center gap-2 text-lg font-semibold text-foreground">
                            <span className="h-5 w-1 rounded-full bg-emerald-400" />
                            Quick Links
                        </h3>

                        <ul className="space-y-4 text-sm">
                            {quickLinks.map((link) => (
                                <li key={link.name}>
                                    <Link
                                        href={link.href}
                                        className="text-muted-foreground transition duration-300 hover:translate-x-1 hover:text-emerald-700 dark:hover:text-emerald-300"
                                    >
                                        {link.name}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Column 3: Get Involved */}
                    <div>
                        <h3 className="mb-6 flex items-center gap-2 text-lg font-semibold text-foreground">
                            <span className="h-5 w-1 rounded-full bg-emerald-400" />
                            Get Involved
                        </h3>

                        <ul className="space-y-4 text-sm">
                            {getInvolvedLinks.map((link) => (
                                <li key={link.name}>
                                    <Link
                                        href={link.href}
                                        className="text-muted-foreground transition duration-300 hover:translate-x-1 hover:text-emerald-700 dark:hover:text-emerald-300"
                                    >
                                        {link.name}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Column 4: Contact */}
                    <div>
                        <h3 className="mb-6 flex items-center gap-2 text-lg font-semibold text-foreground">
                            <span className="h-5 w-1 rounded-full bg-emerald-400" />
                            Contact Us
                        </h3>

                        <div className="space-y-5 text-sm text-muted-foreground">

                            <div className="flex items-start gap-3">
                                <MapPin
                                    size={19}
                                    className="mt-1 shrink-0 text-emerald-600 dark:text-emerald-400"
                                />
                                <p className="leading-6">
                                    Bangladesh
                                    <br />
                                    Serving communities across the country
                                </p>
                            </div>

                            <div className="flex items-center gap-3">
                                <Mail
                                    size={19}
                                    className="shrink-0 text-emerald-600 dark:text-emerald-400"
                                />
                                <Link
                                    href="mailto:hello@socialconnect.com"
                                    className="text-muted-foreground transition hover:text-emerald-700 dark:hover:text-emerald-300"
                                >
                                    hello@socialconnect.com
                                </Link>
                            </div>

                            <div className="flex items-center gap-3">
                                <Phone
                                    size={19}
                                    className="shrink-0 text-emerald-600 dark:text-emerald-400"
                                />
                                <Link
                                    href="tel:+8801700000000"
                                    className="text-muted-foreground transition hover:text-emerald-700 dark:hover:text-emerald-300"
                                >
                                    +880 1700-000000
                                </Link>
                            </div>

                            {/* Event Categories */}
                            <div className="pt-2">
                                <p className="mb-3 font-medium text-foreground">
                                    Our Focus Areas
                                </p>

                                <div className="flex flex-wrap gap-2">
                                    <span className="flex items-center gap-1.5 rounded-full border border-emerald-400/15 bg-emerald-400/5 px-3 py-1.5 text-xs text-emerald-700 dark:text-emerald-300">
                                        <Droplets size={13} />
                                        Blood
                                    </span>

                                    <span className="flex items-center gap-1.5 rounded-full border border-emerald-400/15 bg-emerald-400/5 px-3 py-1.5 text-xs text-emerald-700 dark:text-emerald-300">
                                        <TreePine size={13} />
                                        Nature
                                    </span>

                                    <span className="flex items-center gap-1.5 rounded-full border border-emerald-400/15 bg-emerald-400/5 px-3 py-1.5 text-xs text-emerald-700 dark:text-emerald-300">
                                        <Utensils size={13} />
                                        Food
                                    </span>

                                    <span className="flex items-center gap-1.5 rounded-full border border-emerald-400/15 bg-emerald-400/5 px-3 py-1.5 text-xs text-emerald-700 dark:text-emerald-300">
                                        <Users size={13} />
                                        Community
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>

                </div>

                {/* Bottom Footer */}
                <div className="mt-14 flex flex-col items-center justify-between gap-4 border-t border-border pt-7 text-center sm:flex-row sm:text-left">

                    <p className="text-sm text-muted-foreground">
                        © 2026 SocialConnect. All rights reserved.
                    </p>

                    <div className="flex flex-wrap items-center justify-center gap-5 text-sm text-muted-foreground">
                        <Link
                            href="/privacy-policy"
                            className="transition hover:text-emerald-700 dark:hover:text-emerald-300"
                        >
                            Privacy Policy
                        </Link>

                        <Link
                            href="/terms"
                            className="transition hover:text-emerald-700 dark:hover:text-emerald-300"
                        >
                            Terms & Conditions
                        </Link>
                    </div>

                    <p className="flex items-center gap-2 text-sm text-muted-foreground">
                        Made with
                        <Heart
                            size={15}
                            className="text-emerald-600 dark:text-emerald-400"
                            fill="currentColor"
                        />
                        for humanity
                    </p>

                </div>

            </div>
        </footer>
    );
};

export default Footer;
